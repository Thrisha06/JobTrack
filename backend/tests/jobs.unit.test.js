import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';

import Job, { JOB_STATUSES, JOB_TYPES } from '../src/models/Job.js';
import app from '../src/app.js';

process.env.JWT_SECRET =
  process.env.JWT_SECRET ||
  'unit_test_only_temporary_secret_at_least_32_chars_long';

const startTestServer = async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
};

const apiRequest = (baseUrl, method, path, { headers = {}, body } = {}) =>
  new Promise((resolve, reject) => {
    const req = http.request(
      `${baseUrl}${path}`,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      },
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

describe('Job model validation & defaults', () => {
  const sampleUserId = new mongoose.Types.ObjectId();

  it('accepts valid job data and applies expected defaults', async () => {
    const job = new Job({
      companyName: 'Acme Corp',
      jobTitle: 'Software Engineer',
      user: sampleUserId,
    });

    await job.validate();
    assert.equal(job.status, 'Applied');
    assert.equal(job.jobType, 'Full-time');
    assert.ok(job.applicationDate instanceof Date);
    assert.equal(job.location, '');
    assert.equal(job.salary, '');
    assert.equal(job.jobDescription, '');
    assert.equal(job.jobLink, '');
  });

  it('exposes expected status and jobType enums', () => {
    assert.deepEqual(JOB_STATUSES, [
      'Applied',
      'Interview',
      'Offer',
      'Rejected',
    ]);
    assert.ok(JOB_TYPES.includes('Full-time'));
    assert.ok(JOB_TYPES.includes('Internship'));
  });

  it('rejects missing required fields (companyName, jobTitle, user)', async () => {
    const job = new Job({});
    await assert.rejects(
      () => job.validate(),
      (err) => {
        assert.equal(err.name, 'ValidationError');
        assert.ok(err.errors.companyName);
        assert.ok(err.errors.jobTitle);
        assert.ok(err.errors.user);
        return true;
      }
    );
  });

  it('rejects invalid status, invalid jobType, and unsafe jobLink', async () => {
    const job = new Job({
      companyName: 'Acme Corp',
      jobTitle: 'Backend Developer',
      status: 'Pending',
      jobType: 'Volunteer',
      jobLink: 'javascript:alert(1)',
      user: sampleUserId,
    });

    await assert.rejects(
      () => job.validate(),
      (err) => {
        assert.equal(err.name, 'ValidationError');
        assert.ok(err.errors.status);
        assert.ok(err.errors.jobType);
        assert.ok(err.errors.jobLink);
        return true;
      }
    );
  });

  it('transforms toJSON cleanly (id exposed, _id and __v stripped)', () => {
    const job = new Job({
      companyName: 'Acme Corp',
      jobTitle: 'Full Stack Developer',
      jobLink: 'https://careers.example.com/jobs/123',
      user: sampleUserId,
    });

    const json = job.toJSON();
    assert.ok(json.id);
    assert.equal(json._id, undefined);
    assert.equal(json.__v, undefined);
    assert.equal(String(json.user), String(sampleUserId));
  });
});

describe('/api/jobs authentication guards', () => {
  let server;
  let baseUrl;
  const fakeId = new mongoose.Types.ObjectId().toString();

  before(async () => {
    ({ server, baseUrl } = await startTestServer());
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  const protectedEndpoints = [
    ['POST', '/api/jobs'],
    ['GET', '/api/jobs'],
    ['GET', `/api/jobs/${fakeId}`],
    ['PUT', `/api/jobs/${fakeId}`],
    ['PATCH', `/api/jobs/${fakeId}`],
    ['DELETE', `/api/jobs/${fakeId}`],
  ];

  for (const [method, path] of protectedEndpoints) {
    it(`${method} ${path} rejects missing Authorization header (401)`, async () => {
      const res = await apiRequest(baseUrl, method, path);
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    });

    it(`${method} ${path} rejects invalid Bearer token (401)`, async () => {
      const res = await apiRequest(baseUrl, method, path, {
        headers: { Authorization: 'Bearer invalid.jwt.token' },
      });
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    });
  }
});
