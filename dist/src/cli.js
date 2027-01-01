#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { buildDashboard, discoverAndParseLogs, generateDemoEvents, renderHtmlDashboard, renderTerminalHud, } from './index.js';
function printHelp() {
    console.log(`
TokenTop — Local Offline AI Coding Cost, Prompt Cache & Context Saturation HUD

Usage:
  npx tokentop [options]

Options:
  --demo                 Preview dashboard with realistic multi-agent telemetry (Claude, Codex, Gemini, Cursor, Ollama)
  --dir <log-dir>        Scan a custom directory of .jsonl agent session logs
  --html <output.html>   Export a self-contained interactive dark-mode HTML dashboard
  --json                 Output structured JSON telemetry report
  -h, --help             Show this help message
`);
}
function main() {
    const args = process.argv.slice(2);
    if (args.includes('-h') || args.includes('--help')) {
        printHelp();
        process.exit(0);
    }
    let demo = false;
    let json = false;
    let htmlOut = null;
    const customDirs = [];
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--demo')
            demo = true;
        else if (arg === '--json')
            json = true;
        else if (arg === '--html' && args[i + 1]) {
            htmlOut = args[++i];
        }
        else if (arg === '--dir' && args[i + 1]) {
            customDirs.push(args[++i]);
        }
    }
    const events = demo ? generateDemoEvents() : discoverAndParseLogs(customDirs);
    const dashboard = buildDashboard(events);
    if (htmlOut) {
        const targetFile = path.resolve(htmlOut);
        fs.writeFileSync(targetFile, renderHtmlDashboard(dashboard), 'utf8');
        console.log(`✓ Exported interactive TokenTop HTML dashboard to ${targetFile}`);
    }
    if (json) {
        console.log(JSON.stringify(dashboard, null, 2));
    }
    else if (!htmlOut) {
        console.log(renderTerminalHud(dashboard));
    }
}
main();
