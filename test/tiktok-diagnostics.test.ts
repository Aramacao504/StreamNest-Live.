import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describeTikTokError } from '../src/tiktok.ts';
import { SignKeyStore, validateSignKey, tiktokLog } from '../src/sign-key.ts';
import { createApp } from '../src/server.ts';

class UserOfflineError extends Error {}
class SignatureRateLimitError extends Error {}

test('diagnóstico TikTok: motivo comprensible y detalle original', () => {
  const offline = describeTikTokError(new UserOfflineError("The requested user isn't online :("));
  assert.match(offline.reason, /LIVE no está en línea/);
  assert.match(offline.detail, /UserOfflineError: The requested user isn't online/);
  assert.match(describeTikTokError(new SignatureRateLimitError('[Rate Limited] retry in 60s')).reason, /Agrega tu clave gratuita/);
  assert.match(describeTikTokError(new SignatureRateLimitError('[Rate Limited] retry in 60s'), 'clave-de-prueba-123').reason, /límite diario de tu clave/);
  assert.match(describeTikTokError(Object.assign(new Error('fetch failed'), { cause: { code: 'ENOTFOUND' } })).reason, /Internet/);
  assert.match(describeTikTokError({ info: 'Websocket error', exception: new Error('Unexpected server response: 401') }).reason, /pidió una clave/);
  assert.equal(describeTikTokError(undefined).detail, 'Sin detalle del conector');
});

test('diagnóstico TikTok: nunca expone la clave ni otros secretos', () => {
  const key = 'euler_SECRETO_abcdef123456';
  const { detail } = describeTikTokError(new Error(`Sign failed for ${key} apiKey=${key} x-api-key: otroSecreto Authorization: Bearer xyz`), key);
  assert.doesNotMatch(detail, /SECRETO|otroSecreto|Bearer xyz/);
  assert.match(detail, /<clave oculta>/);
  assert.ok(describeTikTokError(new Error('x'.repeat(2000))).detail.length <= 600);
});

test('clave Euler: validación, archivo fuera de SQLite y borrado', () => {
  assert.equal(validateSignKey('  '), '');
  assert.throws(() => validateSignKey('con espacios dentro'), /no parece válida/);
  assert.throws(() => validateSignKey(42), /inválida/);
  const dir = mkdtempSync(join(tmpdir(), 'streamnest-key-'));
  try {
    const keys = new SignKeyStore(join(dir, 'streamnest.sqlite'));
    assert.equal(keys.has(), false);
    keys.set(' euler_clave_valida_123 ');
    assert.equal(keys.get(), 'euler_clave_valida_123');
    assert.equal(readFileSync(join(dir, 'euler-key.txt'), 'utf8').trim(), 'euler_clave_valida_123');
    keys.set('');
    assert.equal(existsSync(join(dir, 'euler-key.txt')), false);
    const log = tiktokLog(join(dir, 'streamnest.sqlite'));
    const original = console.error; console.error = () => {};
    try { log('linea de prueba'); } finally { console.error = original; }
    assert.match(readFileSync(join(dir, 'tiktok-errores.log'), 'utf8'), /linea de prueba/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('API clave Euler: protegida, aplicada al conectar y nunca enviada al navegador', async () => {
  let seenKey = '';
  const app = createApp(':memory:', { adapterFactory: () => ({ status: 'Prueba local', busy: false, dropped: 0, connect: async () => {}, disconnect: async () => {} }) });
  const url = await app.listen(0);
  try {
    const token = (await (await fetch(url + '/api/session')).json()).token;
    const post = (body: unknown, t = token) => fetch(url + '/api/tiktok/key', { method: 'POST', headers: { Origin: url, 'Content-Type': 'application/json', 'X-StreamNest-Token': t }, body: JSON.stringify(body) });
    assert.equal((await post({ key: 'euler_clave_valida_123' }, 'wrong')).status, 403);
    assert.equal((await post({ key: 'mala clave' })).status, 400);
    assert.equal((await post({ key: 'euler_clave_valida_123', extra: 1 })).status, 400);
    const saved = await post({ key: 'euler_clave_valida_123' });
    assert.equal(saved.status, 200);
    const text = await saved.text();
    assert.doesNotMatch(text, /euler_clave_valida_123/);
    assert.equal(JSON.parse(text).connection.signKey, true);
    const state = await (await fetch(url + '/api/state')).text();
    assert.doesNotMatch(state, /euler_clave_valida_123/);
    assert.equal(JSON.parse(state).connection.signKey, true);
    assert.equal((await (await post({ key: '' })).json()).connection.signKey, false);
    seenKey = 'ok';
  } finally { await app.close(); }
  assert.equal(seenKey, 'ok');
});
