import 'dotenv/config';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import mongoose from 'mongoose';

import connectDB from '../src/config/db.js';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Job from '../src/models/Job.js';

const hasConfiguredUri = () => {
  const uri = process.env.MONGODB_URI?.trim() || '';
  return Boolean(uri) && !/<username>|<password>|<cluster>/i.test(uri);
};

const apiRequest = (baseUrl, method, path, { token, body } = {}) =>
  new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const req = http.request(
      `${baseUrl}${path}`,
      { method, headers },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            body: raw ? JSON.parse(raw) : null,
          });
        });
      }
    );
    req.on('error', reject);
    if (body !== undefined) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });

const ensureTestJwtSecret = () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 16) {
    process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  }
};

describe(
  'Job Application CRUD & Ownership Integration Tests (MongoDB Atlas)',
  { skip: !hasConfiguredUri() && 'MONGODB_URI is not configured in backend/.env' },
  () => {
    let server;
    let baseUrl;
    let userA;
    let userB;
    let tokenA;
    let tokenB;
    let jobA1Id;
    let jobA2Id;
    let jobB1Id;

    const runId = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const createdUserIds = [];
    const createdJobIds = [];

    before(async () => {
      ensureTestJwtSecret();
      await connectDB();

      server = http.createServer(app);
      await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;

      const regA = await apiRequest(baseUrl, 'POST', '/api/auth/register', {
        body: {
          name: 'JobTest User A',
          email: `jobtest-a-${runId}@example.com`,
          password: 'Password123',
        },
      });
      assert.equal(regA.status, 201);
      userA = regA.body.data.user;
      tokenA = regA.body.data.token;
      createdUserIds.push(userA.id);

      const regB = await apiRequest(baseUrl, 'POST', '/api/auth/register', {
        body: {
          name: 'JobTest User B',
          email: `jobtest-b-${runId}@example.com`,
          password: 'Password123',
        },
      });
      assert.equal(regB.status, 201);
      userB = regB.body.data.user;
      tokenB = regB.body.data.token;
      createdUserIds.push(userB.id);
    });

    after(async () => {
      try {
        if (createdJobIds.length > 0) {
          await Job.deleteMany({ _id: { $in: createdJobIds } });
        }
        if (createdUserIds.length > 0) {
          await Job.deleteMany({ user: { $in: createdUserIds } });
          await User.deleteMany({ _id: { $in: createdUserIds } });
        }
      } finally {
        if (server) {
          await new Promise((resolve) => server.close(resolve));
        }
        await mongoose.connection.close();
      }
    });

    it('creates a job application for authenticated User A and ignores spoofed user ID', async () => {
      const res = await apiRequest(baseUrl, 'POST', '/api/jobs', {
        token: tokenA,
        body: {
          companyName: 'Acme Corp',
          jobTitle: 'Backend Engineer',
          location: 'Remote',
          jobType: 'Full-time',
          salary: '$100,000 - $120,000',
          applicationDate: '2026-12-20',
          status: 'Applied',
          jobDescription: 'Build Node.js APIs.',
          jobLink: 'https://careers.acme.example/backend',
          user: userB.id, // Attempted ownership spoofing
        },
      });

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.job.companyName, 'Acme Corp');
      assert.equal(String(res.body.data.job.user), String(userA.id));
      jobA1Id = res.body.data.job.id;
      createdJobIds.push(jobA1Id);
    });

    it('validates create payload and rejects invalid fields (400)', async () => {
      const res = await apiRequest(baseUrl, 'POST', '/api/jobs', {
        token: tokenA,
        body: {
          companyName: '',
          jobTitle: '',
          status: 'InvalidStatus',
          jobType: 'InvalidType',
          jobLink: 'javascript:alert(1)',
        },
      });

      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      const fields = new Set(res.body.errors.map((e) => e.field));
      assert.ok(fields.has('companyName'));
      assert.ok(fields.has('jobTitle'));
      assert.ok(fields.has('status'));
      assert.ok(fields.has('jobType'));
      assert.ok(fields.has('jobLink'));
    });

    it('creates additional applications for User A and User B to verify isolation', async () => {
      const resA2 = await apiRequest(baseUrl, 'POST', '/api/jobs', {
        token: tokenA,
        body: {
          companyName: 'Globex Inc',
          jobTitle: 'Full Stack Developer',
          location: 'Bengaluru',
          jobType: 'Contract',
          status: 'Interview',
        },
      });
      assert.equal(resA2.status, 201);
      jobA2Id = resA2.body.data.job.id;
      createdJobIds.push(jobA2Id);

      const resB1 = await apiRequest(baseUrl, 'POST', '/api/jobs', {
        token: tokenB,
        body: {
          companyName: 'Private Corp',
          jobTitle: 'Secret Role',
          status: 'Offer',
        },
      });
      assert.equal(resB1.status, 201);
      jobB1Id = resB1.body.data.job.id;
      createdJobIds.push(jobB1Id);
    });

    it('returns only the logged-in user applications on GET /api/jobs', async () => {
      const resA = await apiRequest(baseUrl, 'GET', '/api/jobs', {
        token: tokenA,
      });
      assert.equal(resA.status, 200);
      assert.equal(resA.body.data.pagination.total, 2);
      const idsA = resA.body.data.jobs.map((j) => j.id);
      assert.ok(idsA.includes(jobA1Id));
      assert.ok(idsA.includes(jobA2Id));
      assert.ok(!idsA.includes(jobB1Id));

      const resB = await apiRequest(baseUrl, 'GET', '/api/jobs', {
        token: tokenB,
      });
      assert.equal(resB.status, 200);
      assert.equal(resB.body.data.pagination.total, 1);
      assert.equal(resB.body.data.jobs[0].id, jobB1Id);
    });

    it('supports filtering, search, sorting, and pagination on GET /api/jobs', async () => {
      const filtered = await apiRequest(
        baseUrl,
        'GET',
        '/api/jobs?status=Interview&search=Globex&page=1&limit=1',
        { token: tokenA }
      );
      assert.equal(filtered.status, 200);
      assert.equal(filtered.body.data.jobs.length, 1);
      assert.equal(filtered.body.data.jobs[0].id, jobA2Id);
      assert.equal(filtered.body.data.pagination.total, 1);

      const badQuery = await apiRequest(
        baseUrl,
        'GET',
        '/api/jobs?status=Unknown&limit=999',
        { token: tokenA }
      );
      assert.equal(badQuery.status, 400);
    });

    it('returns one job by ID for owner, 404 for another user, and 400 for invalid ID', async () => {
      const own = await apiRequest(baseUrl, 'GET', `/api/jobs/${jobA1Id}`, {
        token: tokenA,
      });
      assert.equal(own.status, 200);
      assert.equal(own.body.data.job.id, jobA1Id);

      const other = await apiRequest(baseUrl, 'GET', `/api/jobs/${jobA1Id}`, {
        token: tokenB,
      });
      assert.equal(other.status, 404);

      const invalid = await apiRequest(baseUrl, 'GET', '/api/jobs/not-an-id', {
        token: tokenA,
      });
      assert.equal(invalid.status, 400);

      const missingId = new mongoose.Types.ObjectId().toString();
      const missing = await apiRequest(baseUrl, 'GET', `/api/jobs/${missingId}`, {
        token: tokenA,
      });
      assert.equal(missing.status, 404);
    });

    it('updates own job via PATCH and PUT, rejects empty body and non-owner', async () => {
      const empty = await apiRequest(baseUrl, 'PATCH', `/api/jobs/${jobA1Id}`, {
        token: tokenA,
        body: {},
      });
      assert.equal(empty.status, 400);

      const patchOwn = await apiRequest(baseUrl, 'PATCH', `/api/jobs/${jobA1Id}`, {
        token: tokenA,
        body: {
          status: 'Offer',
          salary: '$130,000',
          user: userB.id, // Attempted ownership reassignment
        },
      });
      assert.equal(patchOwn.status, 200);
      assert.equal(patchOwn.body.data.job.status, 'Offer');
      assert.equal(patchOwn.body.data.job.salary, '$130,000');
      assert.equal(String(patchOwn.body.data.job.user), String(userA.id));

      const putOwn = await apiRequest(baseUrl, 'PUT', `/api/jobs/${jobA1Id}`, {
        token: tokenA,
        body: { status: 'Rejected' },
      });
      assert.equal(putOwn.status, 200);
      assert.equal(putOwn.body.data.job.status, 'Rejected');

      const otherUpdate = await apiRequest(
        baseUrl,
        'PATCH',
        `/api/jobs/${jobA1Id}`,
        {
          token: tokenB,
          body: { status: 'Offer' },
        }
      );
      assert.equal(otherUpdate.status, 404);
    });

    it('prevents non-owner deletion and allows owner deletion', async () => {
      const otherDelete = await apiRequest(
        baseUrl,
        'DELETE',
        `/api/jobs/${jobA1Id}`,
        { token: tokenB }
      );
      assert.equal(otherDelete.status, 404);

      const ownDelete = await apiRequest(
        baseUrl,
        'DELETE',
        `/api/jobs/${jobA1Id}`,
        { token: tokenA }
      );
      assert.equal(ownDelete.status, 200);
      assert.equal(String(ownDelete.body.data.id), String(jobA1Id));

      const verifyGone = await apiRequest(
        baseUrl,
        'GET',
        `/api/jobs/${jobA1Id}`,
        { token: tokenA }
      );
      assert.equal(verifyGone.status, 404);
    });
  }
);
