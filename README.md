<div align="center">

# 📊 TokenTop

**`htop` for AI Coding Agents — 100% Local, Zero-Cloud Token Burn, Prompt Cache & Context-Rot Monitor**

[![CI](https://github.com/huachenxu76-cyber/tokentop/actions/workflows/ci.yml/badge.svg)](https://github.com/huachenxu76-cyber/tokentop/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](./package.json)
[![100% Offline](https://img.shields.io/badge/privacy-100%25_local_offline-10b981.svg)](./src/parser.ts)
[![Agent Skill Ready](https://img.shields.io/badge/SKILL.md-included-8A2BE2.svg)](./SKILL.md)

[English](./README.md) · [简体中文](./README.zh-CN.md)

</div>

---

## Why TokenTop?

Developers routinely run **Claude Code, OpenAI Codex CLI, Gemini CLI, Cursor, and Ollama** side-by-side — yet have zero unified visibility into:
- **Which project or runaway session ate your daily quota**
- **Whether prompt caching is actually hitting** (and how many dollars it saved you today)
- **Context Rot (`>= 70%` context window saturation)** — the silent threshold where coding agents start forgetting earlier instructions, looping on failing tests, and charging maximum input tokens on every turn

**TokenTop** parses local `.jsonl` session traces directly on your machine (**no accounts, no cloud telemetry, no API keys, zero runtime dependencies**) and renders both a **`btop`-inspired terminal HUD** and an **interactive dark-mode HTML dashboard**.

---

## ⚡ Quick Start (3 Seconds)

```bash
git clone https://github.com/huachenxu76-cyber/tokentop.git
cd tokentop && npm install && npm run build

# 1. Instant live demo across Claude Code, Codex, Gemini CLI, Cursor & Ollama
npm run demo

# 2. Scan your real local ~/.claude, ~/.codex, and ~/.gemini session logs
node dist/src/cli.js

# 3. Export a standalone interactive Dark-Mode Web HUD
node dist/src/cli.js --demo --html tokentop.report.html
```

### Terminal HUD Preview

```text
╭──────────────────────────────────────────────────────────────────────────────╮
│ 📊 TokenTop v1.0.0 — Local Offline AI Coding Cost & Context Saturation HUD   │
╰──────────────────────────────────────────────────────────────────────────────╯
  Est. Spend : $4.08   Cache Saved : $4.75 (77.1% hit)   12h Trend : ▁██▁▁▂▁▃▁▁▁▁
  Tokens     : 259.9k in · 50.0k out · 876.0k cached   Context Rot Alerts : 1 session(s) >=70%

🔥 Active Agent Sessions & Context Window Saturation
  AGENT          PROJECT            MODEL                  CONTEXT SATURATION      COST
  claude-code    payment-gateway    claude-opus-4          ██████████  97.0%  $2.88  ROT!
  gemini-cli     mobile-superapp    gemini-3-pro           █████░░░░░  52.0%  $0.38
  codex          realtime-indexer   gpt-5-codex            █████░░░░░  48.8%  $0.23
  cursor         design-system      claude-sonnet-4        ██████░░░░  58.5%  $0.19
  local-ollama   privacy-vault      qwen3-coder-32b-ollama ████░░░░░░  42.2%  $0.00

  💡 Tip: Sessions above 70% context window suffer degraded recall & higher per-turn cost. Run /compact or delegate sub-tasks.
```

---

## ✨ Key Capabilities

| Feature | Details |
| :--- | :--- |
| **Multi-Agent Log Auto-Discovery** | Reads `~/.claude/projects`, `~/.codex/sessions`, `~/.gemini`, or any `--dir` JSONL directory |
| **Context-Rot Early Warning** | Flags sessions crossing **70% of model context window** (`200K` / `256K` / `1M`) before reasoning degrades |
| **Prompt Cache ROI Calculator** | Computes exact USD saved via Anthropic `cache_read_input_tokens` & OpenAI `cached_tokens` |
| **Interactive Dark-Mode Web HUD** | `--html report.html` generates a zero-dependency single-file HTML dashboard with per-agent filtering |
| **100% Air-Gapped Privacy** | Zero network sockets opened; your prompts, project names, and file paths never leave disk |

---

## License

[MIT](./LICENSE) © [huachenxu76-cyber](https://github.com/huachenxu76-cyber)
