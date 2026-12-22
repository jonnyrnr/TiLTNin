// Smoke test for the tracking API. Run with: npm test
const assert = require('node:assert');
const test = require('node:test');
const app = require('../server');

test('driver API: read, update, reject bad payload', async () => {
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const initial = await (await fetch(`${base}/api/driver`)).json();
    assert.strictEqual(typeof initial.lat, 'number');

    const ok = await fetch(`${base}/api/driver/update`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lat: 33.42, lng: -111.93, eta_minutes: 7 }),
    });
    assert.strictEqual(ok.status, 200);
    const after = await (await fetch(`${base}/api/driver`)).json();
    assert.strictEqual(after.eta_minutes, 7);

    const bad = await fetch(`${base}/api/driver/update`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lat: 'north', lng: 999 }),
    });
    assert.strictEqual(bad.status, 400);

    const home = await fetch(`${base}/home`);
    assert.strictEqual(home.status, 200);
    assert.match(await home.text(), /TilTN Towing/);

    const page = await fetch(`${base}/`);
    assert.strictEqual(page.status, 200);
  } finally {
    server.close();
  }
});
