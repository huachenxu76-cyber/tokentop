import type { TelemetryDashboard } from './types.js';

export function renderHtmlDashboard(dash: TelemetryDashboard): string {
  const payload = JSON.stringify(dash).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>TokenTop — Local AI Coding Telemetry HUD</title>
<style>
  :root {
    --bg: #0b0f17;
    --panel: #131a27;
    --border: #222e42;
    --text: #e6edf7;
    --muted: #8b9bb4;
    --accent: #38bdf8;
    --green: #34d399;
    --amber: #fbbf24;
    --red: #f87171;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    padding: 24px;
    line-height: 1.5;
  }
  .container { max-width: 1040px; margin: 0 auto; }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border);
  }
  .title-group h1 { font-size: 1.35rem; font-weight: 700; letter-spacing: -0.02em; }
  .title-group p { font-size: 0.85rem; color: var(--muted); }
  .badge {
    background: rgba(56, 189, 248, 0.12);
    color: var(--accent);
    border: 1px solid rgba(56, 189, 248, 0.3);
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 600;
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 14px;
    margin-bottom: 20px;
  }
  .card {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 16px;
  }
  .kpi-label { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); }
  .kpi-val { font-size: 1.7rem; font-weight: 700; margin-top: 4px; font-variant-numeric: tabular-nums; }
  .kpi-sub { font-size: 0.8rem; color: var(--muted); margin-top: 4px; }
  .green { color: var(--green); }
  .red { color: var(--red); }
  .amber { color: var(--amber); }
  .filter-bar {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 14px;
  }
  button.chip {
    background: var(--panel);
    color: var(--muted);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 6px 12px;
    font-size: 0.82rem;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  button.chip.active, button.chip:hover {
    color: var(--text);
    border-color: var(--accent);
    background: rgba(56, 189, 248, 0.12);
  }
  table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
  th {
    text-align: left;
    color: var(--muted);
    font-weight: 600;
    font-size: 0.76rem;
    text-transform: uppercase;
    padding: 10px 12px;
    border-bottom: 1px solid var(--border);
  }
  td {
    padding: 12px;
    border-bottom: 1px solid rgba(34, 46, 66, 0.6);
    font-variant-numeric: tabular-nums;
  }
  .bar-bg {
    width: 110px;
    height: 8px;
    background: #1e293b;
    border-radius: 99px;
    overflow: hidden;
    display: inline-block;
    vertical-align: middle;
    margin-right: 8px;
  }
  .bar-fill { height: 100%; border-radius: 99px; }
  .rot-pill {
    background: rgba(248, 113, 113, 0.16);
    color: var(--red);
    border: 1px solid rgba(248, 113, 113, 0.35);
    font-size: 0.7rem;
    padding: 2px 6px;
    border-radius: 6px;
    margin-left: 6px;
    font-weight: 700;
  }
</style>
</head>
<body>
<div class="container">
  <header>
    <div class="title-group">
      <h1>📊 TokenTop Telemetry HUD</h1>
      <p>100% Local & Offline AI Coding Cost, Prompt Cache & Context Saturation Monitor</p>
    </div>
    <span class="badge">Zero-Cloud · Local JSONL</span>
  </header>

  <div class="kpi-grid" id="kpis"></div>

  <div class="filter-bar" id="filters"></div>

  <div class="card">
    <table>
      <thead>
        <tr>
          <th>Agent</th>
          <th>Project</th>
          <th>Model</th>
          <th>Context Window</th>
          <th>Turns</th>
          <th>Saved by Cache</th>
          <th>Est. Cost</th>
        </tr>
      </thead>
      <tbody id="sessionRows"></tbody>
    </table>
  </div>
</div>

<script>
  const DATA = ${payload};
  let selectedAgent = 'all';

  function fmtTok(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'k';
    return String(n);
  }

  function render() {
    const sessions = selectedAgent === 'all'
      ? DATA.sessions
      : DATA.sessions.filter(s => s.agent === selectedAgent);

    const spend = sessions.reduce((a, s) => a + s.costUsd, 0);
    const saved = sessions.reduce((a, s) => a + s.cacheSavedUsd, 0);
    const rotCount = sessions.filter(s => s.contextRotWarning).length;

    document.getElementById('kpis').innerHTML = [
      '<div class="card"><div class="kpi-label">Estimated Spend</div><div class="kpi-val">$' + spend.toFixed(2) + '</div><div class="kpi-sub">' + sessions.length + ' active session(s)</div></div>',
      '<div class="card"><div class="kpi-label">Saved by Prompt Cache</div><div class="kpi-val green">$' + saved.toFixed(2) + '</div><div class="kpi-sub">' + DATA.overallCacheHitPct + '% overall cache hit ratio</div></div>',
      '<div class="card"><div class="kpi-label">Total Tokens Processed</div><div class="kpi-val">' + fmtTok(DATA.totalInputTokens + DATA.totalOutputTokens + DATA.totalCacheReadTokens) + '</div><div class="kpi-sub">' + fmtTok(DATA.totalOutputTokens) + ' generated output</div></div>',
      '<div class="card"><div class="kpi-label">Context Rot Warnings</div><div class="kpi-val ' + (rotCount > 0 ? 'red' : 'green') + '">' + rotCount + '</div><div class="kpi-sub">Sessions >= 70% window limit</div></div>'
    ].join('');

    const agents = ['all', ...Array.from(new Set(DATA.sessions.map(s => s.agent)))];
    document.getElementById('filters').innerHTML = agents.map(a =>
      '<button class="chip ' + (selectedAgent === a ? 'active' : '') + '" onclick="setAgent(\\'' + a + '\\')">' +
      (a === 'all' ? 'All Agents (' + DATA.sessions.length + ')' : a) + '</button>'
    ).join('');

    document.getElementById('sessionRows').innerHTML = sessions.map(s => {
      const color = s.contextSaturationPct >= 70 ? '#f87171' : s.contextSaturationPct >= 50 ? '#fbbf24' : '#34d399';
      const rot = s.contextRotWarning ? '<span class="rot-pill">ROT &gt;70%</span>' : '';
      return '<tr>' +
        '<td><strong>' + s.agent + '</strong></td>' +
        '<td>' + s.project + '</td>' +
        '<td style="color:#8b9bb4">' + s.model + '</td>' +
        '<td><div class="bar-bg"><div class="bar-fill" style="width:' + s.contextSaturationPct + '%;background:' + color + '"></div></div>' + s.contextSaturationPct + '%' + rot + '</td>' +
        '<td>' + s.turns + '</td>' +
        '<td class="green">$' + s.cacheSavedUsd.toFixed(2) + '</td>' +
        '<td><strong>$' + s.costUsd.toFixed(2) + '</strong></td>' +
        '</tr>';
    }).join('');
  }

  window.setAgent = function(agent) {
    selectedAgent = agent;
    render();
  };
  render();
</script>
</body>
</html>`;
}
