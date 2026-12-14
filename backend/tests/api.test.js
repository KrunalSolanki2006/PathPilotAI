import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { splitTextIntoTtsChunks } from '../services/voiceService.js';
import { CAREER_MATCH_WEIGHTS } from '../services/careerMatchingService.js';

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api/v1`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/v1/health returns 200 and service metadata', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.service, 'PathPilot AI API');
});

test('Protected student and admin routes reject unauthenticated requests with 401', async () => {
  const endpoints = [
    '/auth/me',
    '/profile',
    '/dashboard/summary',
    '/learning/domains',
    '/careers',
    '/skill-gap/latest',
    '/roadmaps/current',
    '/progress/overview',
    '/mentor/conversations',
    '/questions',
    '/assessments/attempts',
    '/interviews',
    '/feedback/mine',
    '/admin/me',
    '/admin/health',
    '/admin/activity',
    '/admin/overview',
    '/admin/students',
    '/admin/students/000000000000000000000001',
    '/admin/students/000000000000000000000001/activity',
    '/admin/students/000000000000000000000001/learning-summary',
    '/admin/students/000000000000000000000001/interview-summary',
    '/admin/knowledge-base',
    '/admin/careers',
    '/admin/industry/overview',
    '/admin/industry/jobs',
    '/admin/industry/refresh-history',
    '/admin/resources',
    '/admin/roadmaps',
    '/admin/questions',
    '/admin/assessments',
    '/admin/interview-templates',
    '/admin/interviews',
    '/admin/analytics',
    '/admin/feedback',
  ];

  for (const ep of endpoints) {
    const res = await fetch(`${baseUrl}${ep}`);
    assert.equal(res.status, 401, `Expected 401 for ${ep}, got ${res.status}`);
  }
});

test('POST /api/v1/auth/signup validates missing/invalid fields with 400', async () => {
  const res = await fetch(`${baseUrl}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'A',
      email: 'not-an-email',
      password: 'weak',
      confirmPassword: 'mismatch',
      agreedToTerms: false,
    }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
});

test('Unknown API routes return 404 JSON', async () => {
  const res = await fetch(`${baseUrl}/does-not-exist`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.success, false);
});

test('splitTextIntoTtsChunks respects Groq TTS 200-character limit', () => {
  const longText =
    'Welcome to your technical interview for Backend Developer. Please explain how database normalization up to BCNF eliminates update anomalies, and compare pessimistic locking versus optimistic concurrency control in high-throughput transactional APIs.';
  const chunks = splitTextIntoTtsChunks(longText, 200);
  assert.ok(chunks.length >= 2);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 200, `Chunk exceeded 200 chars: ${chunk.length}`);
  }
});

test('CAREER_MATCH_WEIGHTS sum to 1.0 (100%)', () => {
  const sum = Object.values(CAREER_MATCH_WEIGHTS).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-6);
});

test('CSRF protection blocks state-changing requests from untrusted Origin', async () => {
  const res = await fetch(`${baseUrl}/auth/signin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://evil.example.com',
      'X-Requested-With': 'PathPilot',
    },
    body: JSON.stringify({ email: 'a@b.com', password: '123' }),
  });
  assert.equal(res.status, 403);
});
