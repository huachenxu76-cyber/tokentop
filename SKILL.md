---
name: tokentop
description: Monitor local AI coding agent token spend, prompt cache efficiency, and context window saturation (>70% context rot warning) offline across Claude Code, Codex, Gemini CLI, Cursor, and Ollama.
---

# TokenTop Agent Skill

Use TokenTop whenever the user asks how many tokens/dollars their AI coding sessions are burning, why prompt cache hit rate dropped, or whether a long session is suffering from context-window saturation ("context rot").

## Commands

1. **Show terminal HUD for local sessions**:
   ```bash
   npx tokentop
   ```
2. **Export self-contained interactive HTML report**:
   ```bash
   npx tokentop --html tokentop.report.html
   ```
3. **Preview multi-agent demo telemetry**:
   ```bash
   npx tokentop --demo
   ```
