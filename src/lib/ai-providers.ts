import OpenAI from 'openai'
import Groq from 'groq-sdk'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { HfInference } from '@huggingface/inference'

// Provider types
export type AIProvider = 'openai' | 'groq' | 'gemini' | 'huggingface'

// Initialize clients
const openaiClient = process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null

const groqClient = process.env.GROQ_API_KEY
    ? new Groq({ apiKey: process.env.GROQ_API_KEY })
    : null

const geminiClient = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null

const hfClient = process.env.HUGGINGFACE_API_KEY
    ? new HfInference(process.env.HUGGINGFACE_API_KEY)
    : null

// Generate content with selected provider
export async function generateWithAI(
    prompt: string,
    provider: AIProvider = 'groq'
): Promise<string> {

    switch (provider) {
        case 'openai':
            return generateWithOpenAI(prompt)

        case 'groq':
            return generateWithGroq(prompt)

        case 'gemini':
            return generateWithGemini(prompt)

        case 'huggingface':
            return generateWithHuggingFace(prompt)

        default:
            throw new Error('Invalid AI provider')
    }
}

// OpenAI implementation
async function generateWithOpenAI(prompt: string): Promise<string> {
    if (!openaiClient) {
        throw new Error('OpenAI API key not configured')
    }

    const completion = await openaiClient.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "system",
                content: "You are a professional content writer who creates engaging, high-quality content."
            },
            {
                role: "user",
                content: prompt
            }
        ],
        max_tokens: 600,
        temperature: 0.7,
    })

    return completion.choices[0].message.content || ''
}

// Groq implementation (FREE & FAST)
async function generateWithGroq(prompt: string): Promise<string> {
    if (!groqClient) {
        throw new Error('Groq API key not configured')
    }

    const completion = await groqClient.chat.completions.create({
        model: "llama-3.3-70b-versatile", // Free and powerful
        messages: [
            {
                role: "system",
                content: "You are a professional content writer who creates engaging, high-quality content."
            },
            {
                role: "user",
                content: prompt
            }
        ],
        max_tokens: 600,
        temperature: 0.7,
    })

    return completion.choices[0].message.content || ''
}

// Gemini implementation (FREE)
async function generateWithGemini(prompt: string): Promise<string> {
    if (!geminiClient) {
        throw new Error('Gemini API key not configured')
    }

    const model = geminiClient.getGenerativeModel({ model: "gemini-1.5-flash" })

    const fullPrompt = `You are a professional content writer who creates engaging, high-quality content.\n\n${prompt}`

    const result = await model.generateContent(fullPrompt)
    const response = result.response
    return response.text()
}

// Hugging Face implementation (FREE)
async function generateWithHuggingFace(prompt: string): Promise<string> {
    if (!hfClient) {
        throw new Error('Hugging Face API key not configured')
    }

    const response = await hfClient.textGeneration({
        model: 'mistralai/Mistral-7B-Instruct-v0.2',
        inputs: `You are a professional content writer. ${prompt}`,
        parameters: {
            max_new_tokens: 600,
            temperature: 0.7,
        }
    })

    return response.generated_text
}

// Get available providers
export function getAvailableProviders(): AIProvider[] {
    const providers: AIProvider[] = []

    if (process.env.OPENAI_API_KEY) providers.push('openai')
    if (process.env.GROQ_API_KEY) providers.push('groq')
    if (process.env.GEMINI_API_KEY) providers.push('gemini')
    if (process.env.HUGGINGFACE_API_KEY) providers.push('huggingface')

    return providers
}

// Provider display names
export const providerNames: Record<AIProvider, string> = {
    openai: 'OpenAI (GPT-4o-mini)',
    groq: 'Groq (Llama 3.3 70B) - FREE',
    gemini: 'Google Gemini 1.5 Flash - FREE',
    huggingface: 'Hugging Face (Mistral 7B) - FREE',
}