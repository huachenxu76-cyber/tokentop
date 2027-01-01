export type AgentClient = 'claude-code' | 'codex' | 'gemini-cli' | 'cursor' | 'local-ollama';
export interface UsageEvent {
    agent: AgentClient;
    sessionId: string;
    project: string;
    model: string;
    timestamp: string;
    inputTokens: number;
    outputTokens: number;
    cacheReadTokens: number;
    cacheWriteTokens: number;
}
export interface ModelRate {
    inputPerMillion: number;
    outputPerMillion: number;
    cacheReadPerMillion: number;
    cacheWritePerMillion: number;
    contextWindow: number;
}
export interface SessionMetrics {
    sessionId: string;
    agent: AgentClient;
    project: string;
    model: string;
    turns: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    cacheReadTokens: number;
    peakTurnContextTokens: number;
    contextWindow: number;
    contextSaturationPct: number;
    contextRotWarning: boolean;
    costUsd: number;
    cacheSavedUsd: number;
    lastActive: string;
}
export interface ProjectSummary {
    project: string;
    sessions: number;
    totalTokens: number;
    costUsd: number;
    cacheHitPct: number;
}
export interface TelemetryDashboard {
    generatedAt: string;
    totalEvents: number;
    totalSessions: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    totalCacheReadTokens: number;
    overallCacheHitPct: number;
    totalCostUsd: number;
    totalCacheSavedUsd: number;
    hourlyBurnUsd: number[];
    contextRotSessions: number;
    sessions: SessionMetrics[];
    projects: ProjectSummary[];
}
