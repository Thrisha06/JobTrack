import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

import { formatDashboardStats } from '../src/controllers/dashboardController.js';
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

const apiRequest = (baseUrl, method, path, { headers = {} } = {}) =>
  new Promise((resolve, reject) => {
    const req = http.request(
      `${baseUrl}${path}`,
      { method, headers: { 'Content-Type': 'application/json', ...headers } },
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
    req.end();
  });

describe('formatDashboardStats helper', () => {
  it('returns zero counts and empty arrays when user has no applications', () => {
    const result = formatDashboardStats({
      total: [],
      statusCounts: [],
      monthlyTrends: [],
      recentApplications: [],
    });

    assert.deepEqual(result.summary, {
      totalApplications: 0,
      applied: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    });
    assert.deepEqual(result.statusDistribution, [
      { status: 'Applied', count: 0, percentage: 0 },
      { status: 'Interview', count: 0, percentage: 0 },
      { status: 'Offer', count: 0, percentage: 0 },
      { status: 'Rejected', count: 0, percentage: 0 },
    ]);
    assert.deepEqual(result.monthlyTrends, []);
    assert.deepEqual(result.recentApplications, []);
  });

  it('handles undefined facet result gracefully', () => {
    const result = formatDashboardStats(undefined);
    assert.equal(result.summary.totalApplications, 0);
    assert.equal(result.statusDistribution.length, 4);
    assert.deepEqual(result.monthlyTrends, []);
    assert.deepEqual(result.recentApplications, []);
  });

  it('formats status counts, percentages, and monthly trends accurately', () => {
    const sampleRecent = [
      { id: 'abc', companyName: 'Acme', jobTitle: 'Engineer', status: 'Offer' },
    ];

    const result = formatDashboardStats({
      total: [{ count: 3 }],
      statusCounts: [
        { _id: 'Offer', count: 1 },
        { _id: 'Applied', count: 2 },
        { _id: 'UnknownStatus', count: 99 },
      ],
      monthlyTrends: [
        { _id: { year: 2026, month: 9 }, count: 1 },
        { _id: { year: 2026, month: 12 }, count: 2 },
      ],
      recentApplications: sampleRecent,
    });

    assert.deepEqual(result.summary, {
      totalApplications: 3,
      applied: 2,
      interview: 0,
      offer: 1,
      rejected: 0,
    });

    assert.deepEqual(result.statusDistribution, [
      { status: 'Applied', count: 2, percentage: 66.7 },
      { status: 'Interview', count: 0, percentage: 0 },
      { status: 'Offer', count: 1, percentage: 33.3 },
      { status: 'Rejected', count: 0, percentage: 0 },
    ]);

    assert.deepEqual(result.monthlyTrends, [
      { year: 2026, month: 9, monthKey: '2026-09', label: 'Sep 2026', count: 1 },
      { year: 2026, month: 12, monthKey: '2026-12', label: 'Dec 2026', count: 2 },
    ]);

    assert.deepEqual(result.recentApplications, sampleRecent);
  });
});

describe('/api/dashboard/stats authentication guard', () => {
  let server;
  let baseUrl;

  before(async () => {
    ({ server, baseUrl } = await startTestServer());
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('rejects missing Authorization header (401)', async () => {
    const res = await apiRequest(baseUrl, 'GET', '/api/dashboard/stats');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('rejects non-Bearer Authorization header (401)', async () => {
    const res = await apiRequest(baseUrl, 'GET', '/api/dashboard/stats', {
      headers: { Authorization: 'Basic abc123' },
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('rejects invalid Bearer token (401)', async () => {
    const res = await apiRequest(baseUrl, 'GET', '/api/dashboard/stats', {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });
});
