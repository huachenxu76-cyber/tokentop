import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { StringDecoder } from 'node:string_decoder';
function inferAgentFromPath(filePath) {
    const norm = filePath.toLowerCase();
    if (norm.includes('.claude'))
        return 'claude-code';
    if (norm.includes('.codex'))
        return 'codex';
    if (norm.includes('.gemini'))
        return 'gemini-cli';
    if (norm.includes('cursor'))
        return 'cursor';
    return 'claude-code';
}
export function parseJsonlLine(line, fallbackSession, fallbackProject, fallbackAgent) {
    let obj;
    try {
        obj = JSON.parse(line);
    }
    catch {
        return null;
    }
    // Support Claude Code (`message.usage`), OpenAI/Codex (`usage`), and flat usage events
    const msg = (obj.message ?? {});
    const usage = (obj.usage ?? msg.usage ?? obj.token_usage);
    if (!usage || typeof usage !== 'object')
        return null;
    const inputTokens = Number(usage.input_tokens ?? usage.prompt_tokens ?? usage.inputTokens ?? 0);
    const outputTokens = Number(usage.output_tokens ?? usage.completion_tokens ?? usage.outputTokens ?? 0);
    const cacheReadTokens = Number(usage.cache_read_input_tokens ??
        usage.prompt_tokens_details?.cached_tokens ??
        usage.cacheReadTokens ??
        0);
    const cacheWriteTokens = Number(usage.cache_creation_input_tokens ?? usage.cacheWriteTokens ?? 0);
    if (inputTokens + outputTokens + cacheReadTokens + cacheWriteTokens <= 0) {
        return null;
    }
    const model = String(obj.model ?? msg.model ?? 'claude-sonnet-4');
    const sessionId = String(obj.sessionId ?? obj.session_id ?? fallbackSession);
    const project = String(obj.project ?? obj.cwd ?? fallbackProject);
    const timestamp = String(obj.timestamp ?? obj.created_at ?? new Date().toISOString());
    const agent = obj.agent ?? fallbackAgent;
    return {
        agent,
        sessionId,
        project: path.basename(project) || fallbackProject,
        model,
        timestamp,
        inputTokens,
        outputTokens,
        cacheReadTokens,
        cacheWriteTokens,
    };
}
// Read bounded chunks synchronously to preserve the existing API and event order.
// StringDecoder retains UTF-8 sequences spanning chunk boundaries.
function readJsonlLines(filePath, buffer, onLine) {
    let fd;
    try {
        fd = fs.openSync(filePath, 'r');
    }
    catch {
        return false;
    }
    const decoder = new StringDecoder('utf8');
    let pending = '';
    let complete = false;
    function consume(chunk) {
        let start = 0;
        for (let end = chunk.indexOf('\n'); end !== -1; end = chunk.indexOf('\n', start)) {
            const line = pending + chunk.slice(start, end);
            pending = '';
            onLine(line.endsWith('\r') ? line.slice(0, -1) : line);
            start = end + 1;
        }
        pending += chunk.slice(start);
    }
    try {
        while (true) {
            let length;
            try {
                length = fs.readSync(fd, buffer, 0, buffer.length, null);
            }
            catch {
                return false;
            }
            if (length === 0)
                break;
            consume(decoder.write(buffer.subarray(0, length)));
        }
        consume(decoder.end());
        if (pending)
            onLine(pending);
        complete = true;
    }
    finally {
        try {
            fs.closeSync(fd);
        }
        catch {
            complete = false;
        }
    }
    return complete;
}
export function discoverAndParseLogs(customDirs) {
    const home = os.homedir();
    const roots = customDirs && customDirs.length > 0
        ? customDirs
        : [
            path.join(home, '.claude', 'projects'),
            path.join(home, '.codex', 'sessions'),
            path.join(home, '.gemini'),
        ];
    const events = [];
    const buffer = Buffer.allocUnsafe(64 * 1024);
    function walk(dir, depth) {
        if (depth > 5 || !fs.existsSync(dir))
            return;
        let entries;
        try {
            entries = fs.readdirSync(dir, { withFileTypes: true });
        }
        catch {
            return;
        }
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                if (entry.name === 'node_modules' || entry.name === '.git')
                    continue;
                walk(fullPath, depth + 1);
            }
            else if (entry.isFile() && entry.name.endsWith('.jsonl')) {
                const agent = inferAgentFromPath(fullPath);
                const sessionFallback = path.basename(entry.name, '.jsonl').slice(0, 12);
                const projectFallback = path.basename(path.dirname(fullPath));
                const previousLength = events.length;
                const complete = readJsonlLines(fullPath, buffer, (line) => {
                    if (!line.trim())
                        return;
                    const parsed = parseJsonlLine(line, sessionFallback, projectFallback, agent);
                    if (parsed)
                        events.push(parsed);
                });
                // A read failure discarded the whole file before; do not return partial events.
                if (!complete)
                    events.length = previousLength;
            }
        }
    }
    for (const root of roots) {
        walk(path.resolve(root), 0);
    }
    return events;
}
export function generateDemoEvents() {
    const now = Date.now();
    const mkTime = (hoursAgo) => new Date(now - hoursAgo * 3600_000).toISOString();
    return [
        {
            agent: 'claude-code',
            sessionId: 'sess-auth-v2',
            project: 'payment-gateway',
            model: 'claude-opus-4',
            timestamp: mkTime(10),
            inputTokens: 42_000,
            outputTokens: 6_800,
            cacheReadTokens: 128_000,
            cacheWriteTokens: 18_000,
        },
        {
            agent: 'claude-code',
            sessionId: 'sess-auth-v2',
            project: 'payment-gateway',
            model: 'claude-opus-4',
            timestamp: mkTime(9),
            inputTokens: 28_500,
            outputTokens: 5_400,
            cacheReadTokens: 156_000,
            cacheWriteTokens: 4_000,
        },
        {
            agent: 'codex',
            sessionId: 'sess-rust-api',
            project: 'realtime-indexer',
            model: 'gpt-5-codex',
            timestamp: mkTime(6),
            inputTokens: 31_000,
            outputTokens: 9_200,
            cacheReadTokens: 94_000,
            cacheWriteTokens: 0,
        },
        {
            agent: 'gemini-cli',
            sessionId: 'sess-monorepo',
            project: 'mobile-superapp',
            model: 'gemini-3-pro',
            timestamp: mkTime(4),
            inputTokens: 85_000,
            outputTokens: 11_400,
            cacheReadTokens: 410_000,
            cacheWriteTokens: 25_000,
        },
        {
            agent: 'cursor',
            sessionId: 'sess-ui-kit',
            project: 'design-system',
            model: 'claude-sonnet-4',
            timestamp: mkTime(2),
            inputTokens: 19_400,
            outputTokens: 4_900,
            cacheReadTokens: 88_000,
            cacheWriteTokens: 9_500,
        },
        {
            agent: 'local-ollama',
            sessionId: 'sess-offline',
            project: 'privacy-vault',
            model: 'qwen3-coder-32b-ollama',
            timestamp: mkTime(1),
            inputTokens: 54_000,
            outputTokens: 12_300,
            cacheReadTokens: 0,
            cacheWriteTokens: 0,
        },
    ];
}
