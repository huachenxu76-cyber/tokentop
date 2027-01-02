import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { discoverAndParseLogs } from '../src/parser.js';

const timestamp = '2027-01-01T00:00:00.000Z';
const event = (sessionId: string, project = 'project') => JSON.stringify({
  timestamp, sessionId, project, usage: { input_tokens: 3, output_tokens: 2 },
});

test('streams UTF-8, long lines, CRLF boundaries, ignored lines and final unterminated lines', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tokentop-parser-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  // Put the first byte of a four-byte character at the end of a 64 KiB chunk.
  const prefix = '{"project":"';
  const project = 'x'.repeat(65535 - Buffer.byteLength(prefix)) + '🙂' + '中'.repeat(30000);
  const first = prefix + project + '","sessionId":"long","timestamp":"' + timestamp + '","usage":{"input_tokens":7}}';
  fs.writeFileSync(path.join(dir, 'unicode.jsonl'), `${first}\n\n{invalid}\r\n${event('last', '終点')}`);

  // Put CR at the last byte of a chunk and LF in the next chunk.
  const second = event('crlf');
  const padded = second + ' '.repeat(65535 - Buffer.byteLength(second));
  fs.writeFileSync(path.join(dir, 'boundaries.jsonl'), `${padded}\r\n${event('final')}`);
  fs.writeFileSync(path.join(dir, 'empty.jsonl'), '');

  const events = discoverAndParseLogs([dir]);
  assert.equal(events.length, 4);
  const bySession = new Map(events.map((e) => [e.sessionId, e]));
  assert.equal(bySession.get('long')?.project, project);
  assert.equal(bySession.get('long')?.inputTokens, 7);
  assert.equal(bySession.get('last')?.project, '終点');
  assert.equal(bySession.get('crlf')?.outputTokens, 2);
  assert.equal(bySession.get('final')?.inputTokens, 3);
});

test('uses bounded reads instead of loading the whole JSONL file', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tokentop-parser-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'events.jsonl');
  fs.writeFileSync(file, event('a') + '\n' + ' '.repeat(140000) + '\n' + event('b'));
  const bulk = t.mock.method(fs, 'readFileSync', () => {
    throw new Error('unexpected whole-file read');
  });
  const original = fs.readSync;
  let maxBytes = 0;
  t.mock.method(fs, 'readSync', (...args: any[]) => {
    maxBytes = Math.max(maxBytes, args[3]);
    return Reflect.apply(original, fs, args);
  });
  assert.deepEqual(discoverAndParseLogs([dir]).map((x) => x.sessionId), ['a', 'b']);
  assert.equal(bulk.mock.callCount(), 0);
  assert.ok(maxBytes > 0 && maxBytes <= 64 * 1024);
});

test('discards partial events after a read error and closes the descriptor', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tokentop-parser-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'partial.jsonl'), event('partial') + '\n' + ' '.repeat(150000));
  const read = fs.readSync;
  let calls = 0;
  t.mock.method(fs, 'readSync', (...args: any[]) => {
    if (++calls === 2) throw new Error('synthetic read error');
    return Reflect.apply(read, fs, args);
  });
  const close = fs.closeSync;
  let closed = 0;
  t.mock.method(fs, 'closeSync', (...args: any[]) => {
    closed++;
    return Reflect.apply(close, fs, args);
  });
  assert.deepEqual(discoverAndParseLogs([dir]), []);
  assert.equal(calls, 2);
  assert.equal(closed, 1);
});
