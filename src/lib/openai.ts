import OpenAI from 'openai'

export const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export async function generateContent(prompt: string, type: string = 'general') {
    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `You are a helpful AI assistant specializing in ${type} generation.`
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            max_tokens: 500,
            temperature: 0.7,
        })

        return completion.choices[0].message.content || ''
    } catch (error) {
        console.error('OpenAI API Error:', error)
        throw new Error('Failed to generate content')
    }
}