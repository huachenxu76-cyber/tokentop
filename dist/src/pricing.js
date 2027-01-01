const MODEL_PRICING = {
    'claude-opus': {
        inputPerMillion: 15.0,
        outputPerMillion: 75.0,
        cacheReadPerMillion: 1.5,
        cacheWritePerMillion: 18.75,
        contextWindow: 200_000,
    },
    'claude-sonnet': {
        inputPerMillion: 3.0,
        outputPerMillion: 15.0,
        cacheReadPerMillion: 0.3,
        cacheWritePerMillion: 3.75,
        contextWindow: 200_000,
    },
    'claude-haiku': {
        inputPerMillion: 0.8,
        outputPerMillion: 4.0,
        cacheReadPerMillion: 0.08,
        cacheWritePerMillion: 1.0,
        contextWindow: 200_000,
    },
    'gpt-codex': {
        inputPerMillion: 2.5,
        outputPerMillion: 10.0,
        cacheReadPerMillion: 0.625,
        cacheWritePerMillion: 2.5,
        contextWindow: 256_000,
    },
    'gemini-pro': {
        inputPerMillion: 1.25,
        outputPerMillion: 10.0,
        cacheReadPerMillion: 0.31,
        cacheWritePerMillion: 1.25,
        contextWindow: 1_000_000,
    },
    'gemini-flash': {
        inputPerMillion: 0.15,
        outputPerMillion: 0.6,
        cacheReadPerMillion: 0.0375,
        cacheWritePerMillion: 0.15,
        contextWindow: 1_000_000,
    },
    'deepseek': {
        inputPerMillion: 0.27,
        outputPerMillion: 1.1,
        cacheReadPerMillion: 0.07,
        cacheWritePerMillion: 0.27,
        contextWindow: 128_000,
    },
    'ollama-local': {
        inputPerMillion: 0,
        outputPerMillion: 0,
        cacheReadPerMillion: 0,
        cacheWritePerMillion: 0,
        contextWindow: 128_000,
    },
};
export function resolveModelRate(modelName) {
    const m = modelName.toLowerCase();
    if (m.includes('ollama') || m.includes('qwen') || m.includes('llama')) {
        return MODEL_PRICING['ollama-local'];
    }
    if (m.includes('opus'))
        return MODEL_PRICING['claude-opus'];
    if (m.includes('haiku'))
        return MODEL_PRICING['claude-haiku'];
    if (m.includes('claude') || m.includes('sonnet'))
        return MODEL_PRICING['claude-sonnet'];
    if (m.includes('flash'))
        return MODEL_PRICING['gemini-flash'];
    if (m.includes('gemini'))
        return MODEL_PRICING['gemini-pro'];
    if (m.includes('deepseek'))
        return MODEL_PRICING['deepseek'];
    return MODEL_PRICING['gpt-codex'];
}
export function calculateEventCost(ev) {
    const rate = resolveModelRate(ev.model);
    const inputCost = (ev.inputTokens / 1_000_000) * rate.inputPerMillion;
    const outputCost = (ev.outputTokens / 1_000_000) * rate.outputPerMillion;
    const cacheReadCost = (ev.cacheReadTokens / 1_000_000) * rate.cacheReadPerMillion;
    const cacheWriteCost = (ev.cacheWriteTokens / 1_000_000) * rate.cacheWritePerMillion;
    const costUsd = inputCost + outputCost + cacheReadCost + cacheWriteCost;
    const uncachedEquivalent = (ev.cacheReadTokens / 1_000_000) * rate.inputPerMillion;
    const cacheSavedUsd = Math.max(0, uncachedEquivalent - cacheReadCost);
    return { costUsd, cacheSavedUsd };
}
