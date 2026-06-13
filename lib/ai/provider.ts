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
    try {
        const provider = getAIProvider();
        return await provider.scoreJob(input);
    } catch (error) {
        throw new Error(`scoreJob failed: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function tailorResume(input: Parameters<AIProvider['tailorResume']>[0]): Promise<ReturnType<AIProvider['tailorResume']>> {
    try {
        const provider = getAIProvider();
        return await provider.tailorResume(input);
    } catch (error) {
        throw new Error(`tailorResume failed: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function generateCoverLetter(input: Parameters<AIProvider['generateCoverLetter']>[0]): Promise<ReturnType<AIProvider['generateCoverLetter']>> {
    try {
        const provider = getAIProvider();
        return await provider.generateCoverLetter(input);
    } catch (error) {
        throw new Error(`generateCoverLetter failed: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function generateApplicationMaterials(input: Parameters<AIProvider['generateApplicationMaterials']>[0]): Promise<ReturnType<AIProvider['generateApplicationMaterials']>> {
    try {
        const provider = getAIProvider();
        return await provider.generateApplicationMaterials(input);
    } catch (error) {
        throw new Error(`generateApplicationMaterials failed: ${error instanceof Error ? error.message : String(error)}`);
    }
}