import { calculateEventCost, resolveModelRate } from './pricing.js';
export function buildDashboard(events) {
    const sessionMap = new Map();
    const projectAccum = new Map();
    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    let totalCacheReadTokens = 0;
    let totalCostUsd = 0;
    let totalCacheSavedUsd = 0;
    const hourlyBurnUsd = new Array(12).fill(0);
    const nowMs = Date.now();
    for (const ev of events) {
        const { costUsd, cacheSavedUsd } = calculateEventCost(ev);
        const rate = resolveModelRate(ev.model);
        const turnContext = ev.inputTokens + ev.cacheReadTokens + ev.cacheWriteTokens;
        totalInputTokens += ev.inputTokens;
        totalOutputTokens += ev.outputTokens;
        totalCacheReadTokens += ev.cacheReadTokens;
        totalCostUsd += costUsd;
        totalCacheSavedUsd += cacheSavedUsd;
        const eventMs = Date.parse(ev.timestamp);
        if (!Number.isNaN(eventMs)) {
            const hoursAgo = Math.floor(Math.max(0, nowMs - eventMs) / 3600_000);
            if (hoursAgo < 12) {
                hourlyBurnUsd[11 - hoursAgo] += costUsd;
            }
        }
        const existing = sessionMap.get(ev.sessionId);
        if (!existing) {
            const sat = Math.min(100, Number(((turnContext / rate.contextWindow) * 100).toFixed(1)));
            sessionMap.set(ev.sessionId, {
                sessionId: ev.sessionId,
                agent: ev.agent,
                project: ev.project,
                model: ev.model,
                turns: 1,
                totalInputTokens: ev.inputTokens,
                totalOutputTokens: ev.outputTokens,
                cacheReadTokens: ev.cacheReadTokens,
                peakTurnContextTokens: turnContext,
                contextWindow: rate.contextWindow,
                contextSaturationPct: sat,
                contextRotWarning: sat >= 70,
                costUsd,
                cacheSavedUsd,
                lastActive: ev.timestamp,
            });
        }
        else {
            existing.turns += 1;
            existing.totalInputTokens += ev.inputTokens;
            existing.totalOutputTokens += ev.outputTokens;
            existing.cacheReadTokens += ev.cacheReadTokens;
            existing.costUsd += costUsd;
            existing.cacheSavedUsd += cacheSavedUsd;
            if (turnContext > existing.peakTurnContextTokens) {
                existing.peakTurnContextTokens = turnContext;
                existing.contextSaturationPct = Math.min(100, Number(((turnContext / existing.contextWindow) * 100).toFixed(1)));
                existing.contextRotWarning = existing.contextSaturationPct >= 70;
            }
            if (ev.timestamp > existing.lastActive) {
                existing.lastActive = ev.timestamp;
            }
        }
        const proj = projectAccum.get(ev.project) ?? {
            sessions: new Set(),
            totalTokens: 0,
            cacheRead: 0,
            inputTotal: 0,
            costUsd: 0,
        };
        proj.sessions.add(ev.sessionId);
        proj.totalTokens += ev.inputTokens + ev.outputTokens + ev.cacheReadTokens;
        proj.cacheRead += ev.cacheReadTokens;
        proj.inputTotal += ev.inputTokens + ev.cacheReadTokens;
        proj.costUsd += costUsd;
        projectAccum.set(ev.project, proj);
    }
    const sessions = Array.from(sessionMap.values())
        .map((s) => ({
        ...s,
        costUsd: Number(s.costUsd.toFixed(2)),
        cacheSavedUsd: Number(s.cacheSavedUsd.toFixed(2)),
    }))
        .sort((a, b) => b.costUsd - a.costUsd);
    const projects = Array.from(projectAccum.entries())
        .map(([project, p]) => ({
        project,
        sessions: p.sessions.size,
        totalTokens: p.totalTokens,
        costUsd: Number(p.costUsd.toFixed(2)),
        cacheHitPct: p.inputTotal > 0 ? Number(((p.cacheRead / p.inputTotal) * 100).toFixed(1)) : 0,
    }))
        .sort((a, b) => b.costUsd - a.costUsd);
    const totalPromptSide = totalInputTokens + totalCacheReadTokens;
    const overallCacheHitPct = totalPromptSide > 0 ? Number(((totalCacheReadTokens / totalPromptSide) * 100).toFixed(1)) : 0;
    return {
        generatedAt: new Date().toISOString(),
        totalEvents: events.length,
        totalSessions: sessions.length,
        totalInputTokens,
        totalOutputTokens,
        totalCacheReadTokens,
        overallCacheHitPct,
        totalCostUsd: Number(totalCostUsd.toFixed(2)),
        totalCacheSavedUsd: Number(totalCacheSavedUsd.toFixed(2)),
        hourlyBurnUsd: hourlyBurnUsd.map((v) => Number(v.toFixed(2))),
        contextRotSessions: sessions.filter((s) => s.contextRotWarning).length,
        sessions,
        projects,
    };
}
