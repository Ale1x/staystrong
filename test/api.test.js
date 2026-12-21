const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../index');
const data = require('../reasons/combined.json');
const languages = Object.keys(data).filter(key => Array.isArray(data[key]));
let server;
let base;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await require('node:events').once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

test('health reports only languages and actual message count', async () => {
  const res = await fetch(base + '/health');
  assert.deepEqual(await res.json(), {
    status: 'ok', languages,
    totalReasons: languages.reduce((n, lang) => n + data[lang].length, 0)
  });
});

test('each language returns a message from its own catalog', async () => {
  for (const lang of languages) {
    const res = await fetch(base + '/reasons?lang=' + lang.toUpperCase());
    assert.equal(res.headers.get('access-control-allow-origin'), '*');
    assert.equal(res.headers.get('cache-control'), 'no-store');
    const body = await res.json();
    assert.equal(body.lang, lang);
    assert.ok(data[lang].includes(body.reason));
  }
});

test('missing, unknown and repeated language codes fall back to English', async () => {
  for (const query of ['', '?lang=xx', '?lang=_metadata', '?lang=it&lang=fr']) {
    const res = await fetch(base + '/reasons' + query);
    assert.equal((await res.json()).lang, 'en');
  }
});
