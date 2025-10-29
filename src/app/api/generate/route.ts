import { NextRequest, NextResponse } from 'next/server'
import { generateWithAI, AIProvider, getAvailableProviders } from '@/lib/ai-providers'
import { supabaseAdmin } from '@/lib/supabase'  // Changed from supabase to supabaseAdmin

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        console.log('📥 Received request:', body)

        const { topic, contentType, tone, userId, provider } = body

        // Validate input
        if (!topic || !contentType || !userId) {
            console.error('❌ Missing required fields:', { topic, contentType, userId })
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            )
        }

        console.log('✅ Validation passed')

        // Check if provider is available
        const availableProviders = getAvailableProviders()
        console.log('📋 Available providers:', availableProviders)

        const selectedProvider = (provider || 'groq') as AIProvider

        if (!availableProviders.includes(selectedProvider)) {
            console.error('❌ Provider not available:', selectedProvider)
            return NextResponse.json(
                { error: `${selectedProvider} is not configured. Please add API key.` },
                { status: 400 }
            )
        }

        console.log('✅ Using provider:', selectedProvider)

        // Create prompt based on content type
        let prompt = ''

        switch (contentType) {
            case 'blog':
                prompt = `Write a comprehensive blog post about "${topic}". Make it engaging, informative, and around 300-400 words. Use a ${tone || 'professional'} tone.`
                break
            case 'email':
                prompt = `Write a compelling marketing email about "${topic}". Make it persuasive and concise. Use a ${tone || 'friendly'} tone. Include a clear call-to-action.`
                break
            case 'description':
                prompt = `Write a product description for "${topic}". Highlight key features and benefits. Make it compelling and SEO-friendly. Use a ${tone || 'professional'} tone.`
                break
            case 'social':
                prompt = `Write an engaging social media post about "${topic}". Make it catchy, shareable, and under 200 characters. Use a ${tone || 'casual'} tone. Include relevant hashtags.`
                break
            default:
                prompt = `Write content about "${topic}" in a ${tone || 'professional'} tone.`
        }

        console.log('📝 Prompt created, generating content...')

        // Generate content with selected AI provider
        const generatedContent = await generateWithAI(prompt, selectedProvider)

        console.log('✅ Content generated, length:', generatedContent.length)
        console.log('💾 Attempting to save to database...')
        console.log('User ID:', userId)

        // Save to history - using supabaseAdmin (bypasses RLS)
        const historyData = {
            user_id: userId,
            project_type: 'content' as const,
            input_type: contentType,
            input_data: `${topic} (${selectedProvider})`,
            output_data: generatedContent,
        }

        console.log('📦 Data to save:', historyData)

        const { data: savedData, error: dbError } = await supabaseAdmin  // Changed here
            .from('history')
            .insert(historyData)
            .select()

        if (dbError) {
            console.error('❌ Database save error:', dbError)
            console.error('Error details:', JSON.stringify(dbError, null, 2))
        } else {
            console.log('✅ Successfully saved to database!')
            console.log('Saved data:', savedData)
        }

        return NextResponse.json({
            content: generatedContent,
            provider: selectedProvider,
            success: true,
            saved: !dbError
        })

    } catch (error: any) {
        console.error('💥 Generation error:', error)
        console.error('Error stack:', error.stack)
        return NextResponse.json(
            { error: error.message || 'Failed to generate content' },
            { status: 500 }
        )
    }
}

// GET endpoint to check available providers
export async function GET() {
    const availableProviders = getAvailableProviders()
    return NextResponse.json({ providers: availableProviders })
}