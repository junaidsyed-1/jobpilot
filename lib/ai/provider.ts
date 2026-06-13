import { AIProvider } from '@/types/ai';
import { createMockProvider } from './mock';
import { createMinimaxProvider, MinimaxConfig } from './minimax';

let cachedProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
    if (cachedProvider) {
        return cachedProvider;
    }

    const apiKey = process.env.MINIMAX_API_KEY;
    const groupId = process.env.MINIMAX_GROUP_ID;

    if (apiKey && groupId) {
        const config: MinimaxConfig = { apiKey, groupId };
        cachedProvider = createMinimaxProvider(config);
    } else {
        cachedProvider = createMockProvider();
    }

    return cachedProvider;
}

export async function scoreJob(input: Parameters<AIProvider['scoreJob']>[0]): Promise<ReturnType<AIProvider['scoreJob']>> {
    const provider = getAIProvider();
    return provider.scoreJob(input);
}

export async function tailorResume(input: Parameters<AIProvider['tailorResume']>[0]): Promise<ReturnType<AIProvider['tailorResume']>> {
    const provider = getAIProvider();
    return provider.tailorResume(input);
}

export async function generateCoverLetter(input: Parameters<AIProvider['generateCoverLetter']>[0]): Promise<ReturnType<AIProvider['generateCoverLetter']>> {
    const provider = getAIProvider();
    return provider.generateCoverLetter(input);
}

export async function generateApplicationMaterials(input: Parameters<AIProvider['generateApplicationMaterials']>[0]): Promise<ReturnType<AIProvider['generateApplicationMaterials']>> {
    const provider = getAIProvider();
    return provider.generateApplicationMaterials(input);
}