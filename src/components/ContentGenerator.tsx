'use client'

import { useState, useEffect } from 'react'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { providerNames, AIProvider } from '@/lib/ai-providers'

interface ContentGeneratorProps {
    userId: string
}

export function ContentGenerator({ userId }: ContentGeneratorProps) {
    const [topic, setTopic] = useState('')
    const [contentType, setContentType] = useState('blog')
    const [tone, setTone] = useState('professional')
    const [provider, setProvider] = useState<AIProvider>('groq')
    const [availableProviders, setAvailableProviders] = useState<AIProvider[]>([])
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState('')
    const [error, setError] = useState('')

    // Load available providers
    useEffect(() => {
        fetch('/api/generate')
            .then(res => res.json())
            .then(data => {
                setAvailableProviders(data.providers)
                if (data.providers.length > 0) {
                    setProvider(data.providers[0])
                }
            })
            .catch(err => console.error('Failed to load providers:', err))
    }, [])

    const handleGenerate = async () => {
        if (!topic.trim()) {
            setError('Please enter a topic')
            return
        }

        if (availableProviders.length === 0) {
            setError('No AI providers configured. Please add at least one API key in your .env.local file.')
            return
        }

        setLoading(true)
        setError('')
        setResult('')

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    topic,
                    contentType,
                    tone,
                    userId,
                    provider,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate content')
            }

            setResult(data.content)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const copyToClipboard = () => {
        navigator.clipboard.writeText(result)
        alert('Copied to clipboard!')
    }

    return (
        <div className="space-y-6">
            <Card>
                <h2 className="font-subheading text-2xl font-semibold mb-6">
                    Generate Content
                </h2>

                <div className="space-y-4">
                    {/* AI Provider Selection */}
                    {availableProviders.length > 0 ? (
                        <div>
                            <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                                AI Provider
                            </label>
                            <select
                                value={provider}
                                onChange={(e) => setProvider(e.target.value as AIProvider)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                disabled={loading}
                            >
                                {availableProviders.map((p) => (
                                    <option key={p} value={p}>
                                        {providerNames[p]}
                                    </option>
                                ))}
                            </select>
                        </div>
                    ) : (
                        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg text-sm">
                            ⚠️ No AI providers configured. Add at least one API key to your .env.local file.
                        </div>
                    )}

                    {/* Topic Input */}
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                            Topic or Product Name
                        </label>
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., Sustainable Coffee Makers"
                            disabled={loading}
                        />
                    </div>

                    {/* Content Type */}
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                            Content Type
                        </label>
                        <select
                            value={contentType}
                            onChange={(e) => setContentType(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            disabled={loading}
                        >
                            <option value="blog">Blog Post</option>
                            <option value="email">Email Copy</option>
                            <option value="description">Product Description</option>
                            <option value="social">Social Media Post</option>
                        </select>
                    </div>

                    {/* Tone */}
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                            Tone
                        </label>
                        <select
                            value={tone}
                            onChange={(e) => setTone(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            disabled={loading}
                        >
                            <option value="professional">Professional</option>
                            <option value="casual">Casual</option>
                            <option value="friendly">Friendly</option>
                            <option value="formal">Formal</option>
                            <option value="enthusiastic">Enthusiastic</option>
                        </select>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Generate Button */}
                    <Button
                        onClick={handleGenerate}
                        disabled={loading || availableProviders.length === 0}
                        className="w-full"
                    >
                        {loading ? 'Generating...' : 'Generate Content'}
                    </Button>
                </div>
            </Card>

            {/* Result */}
            {result && (
                <Card>
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-subheading text-xl font-semibold">
                            Generated Content
                            <span className="text-sm font-normal text-text-muted ml-2">
                                (via {providerNames[provider]})
                            </span>
                        </h3>
                        <Button
                            onClick={copyToClipboard}
                            variant="secondary"
                            className="text-sm"
                        >
                            Copy
                        </Button>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-[var(--color-text)] whitespace-pre-wrap">
                            {result}
                        </p>
                    </div>
                </Card>
            )}
        </div>
    )
}