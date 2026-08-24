/**
 * CartMind AI backend integration smoke tests.
 *
 * Uses Node's built-in test runner (zero extra dependencies). Spawns a real
 * server instance on port 5099 backed by an embedded in-memory MongoDB,
 * then exercises authentication, demo-data seeding, and recommendation
 * generation end-to-end over HTTP.
 *
 * Run: npm test   (from the server/ directory)
 */
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const PORT = 5099;
const BASE = `http://127.0.0.1:${PORT}/api`;
let serverProcess;

async function waitForHealth(timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/health`);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Server did not become healthy in time');
}

test('API smoke: auth, seed & recommendations', async (t) => {
  // --- Boot isolated server instance ---
  serverProcess = spawn(process.execPath, ['server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'ignore',
  });
  t.after(() => serverProcess.kill());
  await waitForHealth();

  const email = `test-${Date.now()}@cartmind.test`;

  await t.test('registers a new user and returns a JWT', async () => {
    const res = await fetch(`${BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email, password: 'password123' }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.ok(body.data.token);
    assert.equal(body.data.email, email);
  });

  await t.test('rejects duplicate registration', async () => {
    const res = await fetch(`${BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email, password: 'password123' }),
    });
    assert.equal(res.status, 400);
  });

  let token;
  await t.test('logs in with valid credentials', async () => {
    const res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'password123' }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(body.data.token);
    token = body.data.token;
  });

  await t.test('rejects login with wrong password', async () => {
    const res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'wrongpass' }),
    });
    assert.equal(res.status, 401);
  });

  const auth = { Authorization: `Bearer ${token}` };

  await t.test('blocks protected routes without a token', async () => {
    const res = await fetch(`${BASE}/pantry`);
    assert.equal(res.status, 401);
  });

  await t.test('returns current user via /auth/me', async () => {
    const res = await fetch(`${BASE}/auth/me`, { headers: auth });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.email, email);
  });

  await t.test('updates profile preferences', async () => {
    const res = await fetch(`${BASE}/auth/profile`, {
      method: 'PUT',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ shoppingMode: 'regular', monthlyBudget: 7500 }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.data.shoppingMode, 'regular');
    assert.equal(body.data.monthlyBudget, 7500);
  });

  await t.test('seeds demo data successfully with expected counts', async () => {
    const res = await fetch(`${BASE}/seed`, { method: 'POST', headers: auth });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.pantryCount, 12);
    assert.equal(body.groceryCount, 4);
    assert.equal(body.purchaseCount, 10);
    assert.ok(body.recommendationCount > 0);
  });

  await t.test('seeded grocery list is fully populated', async () => {
    const res = await fetch(`${BASE}/grocery`, { headers: auth });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.data.length, 4);
  });

  await t.test('recommendations are ordered HIGH -> MEDIUM -> LOW', async () => {
    const res = await fetch(`${BASE}/recommendations`, { headers: auth });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(body.data.length > 0);
    const rank = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    const ranks = body.data.map((r) => rank[r.priority]);
    for (let i = 1; i < ranks.length; i++) {
      assert.ok(ranks[i - 1] <= ranks[i], `priority out of order at index ${i}`);
    }
  });

  await t.test('smart pairing returns suggestions for known items', async () => {
    const res = await fetch(`${BASE}/recommendations/smart-pair`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemName: 'Bread' }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length > 0);
  });
});