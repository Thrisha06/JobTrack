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
  'Dashboard Statistics & Ownership Integration Tests (MongoDB Atlas)',
  { skip: !hasConfiguredUri() && 'MONGODB_URI is not configured in backend/.env' },
  () => {
    let server;
    let baseUrl;
    let tokenA;
    let tokenB;
    let jobAToMutateId;
    let jobAToDeleteId;

    const runId = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const createdUserIds = [];
    const createdJobIds = [];

    const createTestJob = async (token, payload) => {
      const res = await apiRequest(baseUrl, 'POST', '/api/jobs', {
        token,
        body: payload,
      });
      assert.equal(res.status, 201);
      createdJobIds.push(res.body.data.job.id);
      return res.body.data.job;
    };

    before(async () => {
      ensureTestJwtSecret();
      await connectDB();

      server = http.createServer(app);
      await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;

      const regA = await apiRequest(baseUrl, 'POST', '/api/auth/register', {
        body: {
          name: 'DashTest User A',
          email: `dashtest-a-${runId}@example.com`,
          password: 'Password123',
        },
      });
      assert.equal(regA.status, 201);
      tokenA = regA.body.data.token;
      createdUserIds.push(regA.body.data.user.id);

      const regB = await apiRequest(baseUrl, 'POST', '/api/auth/register', {
        body: {
          name: 'DashTest User B',
          email: `dashtest-b-${runId}@example.com`,
          password: 'Password123',
        },
      });
      assert.equal(regB.status, 201);
      tokenB = regB.body.data.token;
      createdUserIds.push(regB.body.data.user.id);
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

    it('returns zero counts and empty arrays when user has no applications', async () => {
      const res = await apiRequest(baseUrl, 'GET', '/api/dashboard/stats', {
        token: tokenB,
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.deepEqual(res.body.data.summary, {
        totalApplications: 0,
        applied: 0,
        interview: 0,
        offer: 0,
        rejected: 0,
      });
      assert.deepEqual(res.body.data.statusDistribution, [
        { status: 'Applied', count: 0, percentage: 0 },
        { status: 'Interview', count: 0, percentage: 0 },
        { status: 'Offer', count: 0, percentage: 0 },
        { status: 'Rejected', count: 0, percentage: 0 },
      ]);
      assert.deepEqual(res.body.data.monthlyTrends, []);
      assert.deepEqual(res.body.data.recentApplications, []);
    });

    it('computes accurate counts, distribution, monthly trends, and top 5 recent jobs for User A', async () => {
      // Seed 7 applications for User A across 3 months and all 4 statuses
      const job1 = await createTestJob(tokenA, {
        companyName: 'Alpha Co',
        jobTitle: 'Junior Dev',
        status: 'Applied',
        applicationDate: '2026-10-05T00:00:00.000Z',
      });
      jobAToDeleteId = job1.id;

      await createTestJob(tokenA, {
        companyName: 'Beta Co',
        jobTitle: 'API Dev',
        status: 'Rejected',
        applicationDate: '2026-10-20T00:00:00.000Z',
      });

      await createTestJob(tokenA, {
        companyName: 'Gamma Co',
        jobTitle: 'Frontend Dev',
        status: 'Interview',
        applicationDate: '2026-11-02T00:00:00.000Z',
      });

      const job4 = await createTestJob(tokenA, {
        companyName: 'Delta Co',
        jobTitle: 'Platform Dev',
        status: 'Applied',
        applicationDate: '2026-11-18T00:00:00.000Z',
      });
      jobAToMutateId = job4.id;

      await createTestJob(tokenA, {
        companyName: 'Epsilon Co',
        jobTitle: 'Node Engineer',
        status: 'Interview',
        applicationDate: '2026-12-01T00:00:00.000Z',
      });

      await createTestJob(tokenA, {
        companyName: 'Zeta Co',
        jobTitle: 'MERN Developer',
        status: 'Applied',
        applicationDate: '2026-12-10T00:00:00.000Z',
      });

      await createTestJob(tokenA, {
        companyName: 'Omega Co',
        jobTitle: 'Senior Engineer',
        status: 'Offer',
        applicationDate: '2026-12-22T00:00:00.000Z',
      });

      // Seed 2 applications for User B in an earlier month to verify isolation
      await createTestJob(tokenB, {
        companyName: 'Private One',
        jobTitle: 'Hidden Role 1',
        status: 'Offer',
        applicationDate: '2026-09-10T00:00:00.000Z',
      });
      await createTestJob(tokenB, {
        companyName: 'Private Two',
        jobTitle: 'Hidden Role 2',
        status: 'Applied',
        applicationDate: '2026-09-25T00:00:00.000Z',
      });

      const resA = await apiRequest(baseUrl, 'GET', '/api/dashboard/stats', {
        token: tokenA,
      });

      assert.equal(resA.status, 200);
      assert.equal(resA.body.success, true);

      assert.deepEqual(resA.body.data.summary, {
        totalApplications: 7,
        applied: 3,
        interview: 2,
        offer: 1,
        rejected: 1,
      });

      const distMap = Object.fromEntries(
        resA.body.data.statusDistribution.map((d) => [d.status, d])
      );
      assert.equal(distMap.Applied.count, 3);
      assert.equal(distMap.Applied.percentage, 42.9);
      assert.equal(distMap.Interview.count, 2);
      assert.equal(distMap.Interview.percentage, 28.6);
      assert.equal(distMap.Offer.count, 1);
      assert.equal(distMap.Offer.percentage, 14.3);
      assert.equal(distMap.Rejected.count, 1);
      assert.equal(distMap.Rejected.percentage, 14.3);

      assert.deepEqual(resA.body.data.monthlyTrends, [
        { year: 2026, month: 10, monthKey: '2026-10', label: 'Oct 2026', count: 2 },
        { year: 2026, month: 11, monthKey: '2026-11', label: 'Nov 2026', count: 2 },
        { year: 2026, month: 12, monthKey: '2026-12', label: 'Dec 2026', count: 3 },
      ]);

      const recent = resA.body.data.recentApplications;
      assert.equal(recent.length, 5);
      assert.deepEqual(
        recent.map((j) => j.companyName),
        ['Omega Co', 'Zeta Co', 'Epsilon Co', 'Delta Co', 'Gamma Co']
      );
      assert.ok(recent[0].id);
      assert.equal(recent[0]._id, undefined);
      assert.equal(recent[0].__v, undefined);
    });

    it('isolates User B statistics strictly from User A data', async () => {
      const resB = await apiRequest(baseUrl, 'GET', '/api/dashboard/stats', {
        token: tokenB,
      });

      assert.equal(resB.status, 200);
      assert.deepEqual(resB.body.data.summary, {
        totalApplications: 2,
        applied: 1,
        interview: 0,
        offer: 1,
        rejected: 0,
      });
      assert.deepEqual(resB.body.data.monthlyTrends, [
        { year: 2026, month: 9, monthKey: '2026-09', label: 'Sep 2026', count: 2 },
      ]);
      assert.deepEqual(
        resB.body.data.recentApplications.map((j) => j.companyName),
        ['Private Two', 'Private One']
      );
    });

    it('reflects status updates and deletions live in User A stats', async () => {
      const updateRes = await apiRequest(
        baseUrl,
        'PATCH',
        `/api/jobs/${jobAToMutateId}`,
        {
          token: tokenA,
          body: { status: 'Offer' },
        }
      );
      assert.equal(updateRes.status, 200);

      const deleteRes = await apiRequest(
        baseUrl,
        'DELETE',
        `/api/jobs/${jobAToDeleteId}`,
        { token: tokenA }
      );
      assert.equal(deleteRes.status, 200);

      const resA = await apiRequest(baseUrl, 'GET', '/api/dashboard/stats', {
        token: tokenA,
      });

      assert.equal(resA.status, 200);
      assert.deepEqual(resA.body.data.summary, {
        totalApplications: 6,
        applied: 1,
        interview: 2,
        offer: 2,
        rejected: 1,
      });
      assert.equal(resA.body.data.monthlyTrends[0].count, 1); // Oct dropped from 2 to 1
    });
  }
);
