import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDashboard,
  generateDemoEvents,
  parseJsonlLine,
  renderHtmlDashboard,
  renderTerminalHud,
} from '../src/index.js';

test('parses Claude Code and OpenAI/Codex JSONL usage trace lines accurately', () => {
  const claudeLine = JSON.stringify({
    sessionId: 's-1',
    cwd: '/Users/dev/my-api',
    message: {
      model: 'claude-sonnet-4-20260514',
      usage: {
        input_tokens: 1200,
        output_tokens: 450,
        cache_read_input_tokens: 14000,
        cache_creation_input_tokens: 500,
      },
    },
  });

  const ev1 = parseJsonlLine(claudeLine, 'fallback', 'proj', 'claude-code');
  assert.ok(ev1);
  assert.equal(ev1.project, 'my-api');
  assert.equal(ev1.inputTokens, 1200);
  assert.equal(ev1.cacheReadTokens, 14000);

  const codexLine = JSON.stringify({
    model: 'gpt-5-codex',
    usage: {
      prompt_tokens: 4000,
      completion_tokens: 800,
      prompt_tokens_details: { cached_tokens: 2500 },
    },
  });
  const ev2 = parseJsonlLine(codexLine, 's-2', 'cli-app', 'codex');
  assert.ok(ev2);
  assert.equal(ev2.cacheReadTokens, 2500);
});

test('aggregates multi-agent spend, cache savings, and >70% context-rot alerts', () => {
  const events = generateDemoEvents();
  const dash = buildDashboard(events);

  assert.equal(dash.totalSessions, 5);
  assert.ok(dash.totalCostUsd > 0);
  assert.ok(dash.totalCacheSavedUsd > 0);
  assert.ok(dash.overallCacheHitPct > 50);
  assert.equal(dash.contextRotSessions, 1);

  const hud = renderTerminalHud(dash);
  assert.equal(hud.includes('TokenTop v1.0.0'), true);
  assert.equal(hud.includes('ROT!'), true);

  const html = renderHtmlDashboard(dash);
  assert.equal(html.includes('<!DOCTYPE html>'), true);
  assert.equal(html.includes('payment-gateway'), true);
});
