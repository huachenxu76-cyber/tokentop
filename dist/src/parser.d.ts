import type { AgentClient, UsageEvent } from './types.js';
export declare function parseJsonlLine(line: string, fallbackSession: string, fallbackProject: string, fallbackAgent: AgentClient): UsageEvent | null;
export declare function discoverAndParseLogs(customDirs?: string[]): UsageEvent[];
export declare function generateDemoEvents(): UsageEvent[];
