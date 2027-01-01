import type { ModelRate, UsageEvent } from './types.js';
export declare function resolveModelRate(modelName: string): ModelRate;
export declare function calculateEventCost(ev: UsageEvent): {
    costUsd: number;
    cacheSavedUsd: number;
};
