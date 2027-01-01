import type { TelemetryDashboard } from './types.js';

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  bgRed: '\x1b[41m\x1b[37m',
};

const SPARK_CHARS = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];

export function renderSparkline(values: number[]): string {
  const max = Math.max(...values, 0.001);
  return values
    .map((v) => {
      if (v <= 0) return '▁';
      const idx = Math.min(7, Math.floor((v / max) * 7));
      return SPARK_CHARS[idx];
    })
    .join('');
}

function meter(pct: number, width = 12): string {
  const filled = Math.round((Math.min(100, Math.max(0, pct)) / 100) * width);
  const color = pct >= 70 ? C.red : pct >= 50 ? C.yellow : C.green;
  return `${color}${'█'.repeat(filled)}${C.dim}${'░'.repeat(Math.max(0, width - filled))}${C.reset}`;
}

function fmtTok(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

export function renderTerminalHud(dash: TelemetryDashboard): string {
  const out: string[] = [];
  out.push('');
  out.push(
    `${C.bold}${C.cyan}╭──────────────────────────────────────────────────────────────────────────────╮${C.reset}`
  );
  out.push(
    `${C.bold}${C.cyan}│${C.reset} ${C.bold}📊 TokenTop v1.0.0${C.reset} ${C.dim}— Local Offline AI Coding Cost & Context Saturation HUD${C.reset}   ${C.bold}${C.cyan}│${C.reset}`
  );
  out.push(
    `${C.bold}${C.cyan}╰──────────────────────────────────────────────────────────────────────────────╯${C.reset}`
  );

  if (dash.totalSessions === 0) {
    out.push(
      `  ${C.yellow}No local AI agent JSONL traces found yet.${C.reset} Run ${C.bold}tokentop --demo${C.reset} to preview the live dashboard!\n`
    );
    return out.join('\n');
  }

  out.push(
    `  Est. Spend : ${C.bold}$${dash.totalCostUsd.toFixed(2)}${C.reset}   Cache Saved : ${C.green}${C.bold}$${dash.totalCacheSavedUsd.toFixed(2)}${C.reset} (${dash.overallCacheHitPct}% hit)   12h Trend : ${C.magenta}${renderSparkline(dash.hourlyBurnUsd)}${C.reset}`
  );
  out.push(
    `  Tokens     : ${C.bold}${fmtTok(dash.totalInputTokens)} in${C.reset} · ${C.bold}${fmtTok(dash.totalOutputTokens)} out${C.reset} · ${C.green}${fmtTok(dash.totalCacheReadTokens)} cached${C.reset}   Context Rot Alerts : ${
      dash.contextRotSessions > 0
        ? `${C.red}${C.bold}${dash.contextRotSessions} session(s) >=70%${C.reset}`
        : `${C.green}0${C.reset}`
    }`
  );

  out.push(`\n${C.bold}🔥 Active Agent Sessions & Context Window Saturation${C.reset}`);
  out.push(
    `${C.dim}  AGENT          PROJECT            MODEL                  CONTEXT SATURATION      COST${C.reset}`
  );
  for (const s of dash.sessions.slice(0, 8)) {
    const warn = s.contextRotWarning ? ` ${C.bgRed}${C.bold} ROT! ${C.reset}` : '';
    out.push(
      `  ${s.agent.padEnd(14)} ${s.project.slice(0, 18).padEnd(18)} ${s.model.slice(0, 22).padEnd(22)} ${meter(s.contextSaturationPct, 10)} ${String(s.contextSaturationPct + '%').padStart(5)}  ${C.bold}$${s.costUsd.toFixed(2)}${C.reset}${warn}`
    );
  }

  out.push(`\n${C.bold}📁 Project Token Burn Leaderboard${C.reset}`);
  for (const p of dash.projects.slice(0, 6)) {
    out.push(
      `  • ${C.bold}${p.project.padEnd(20)}${C.reset} ${fmtTok(p.totalTokens).padStart(8)} tok   cache ${String(p.cacheHitPct + '%').padStart(5)}   ${C.cyan}$${p.costUsd.toFixed(2)}${C.reset}`
    );
  }

  if (dash.contextRotSessions > 0) {
    out.push(
      `\n  ${C.yellow}💡 Tip:${C.reset} Sessions above 70% context window suffer degraded recall & higher per-turn cost. Run ${C.bold}/compact${C.reset} or delegate sub-tasks.`
    );
  }

  out.push('');
  return out.join('\n');
}
