'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'

export default function SettingsPage() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadUser()
    }, [])

    const loadUser = async () => {
        const { data: { session } } = await supabase.auth.getSession()

        if (!session) {
            router.push('/auth/login')
            return
        }

        setUser(session.user)
        setLoading(false)
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-lg text-text-muted">Loading...</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="font-heading text-4xl font-bold text-[var(--color-text)] mb-2">
                        Settings
                    </h1>
                    <p className="font-body text-text-muted">
                        Manage your account and AI provider preferences
                    </p>
                </div>

                <div className="space-y-6">
                    {/* Account Information */}
                    <div className="bg-surface rounded-lg p-6 shadow-sm border border-gray-200">
                        <h2 className="font-subheading text-xl font-semibold mb-4">
                            Account Information
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                                    Email Address
                                </label>
                                <p className="text-sm text-text-muted bg-gray-50 px-4 py-2 rounded">
                                    {user?.email}
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[var(--color-text)] mb-1">
                                    Account Created
                                </label>
                                <p className="text-sm text-text-muted bg-gray-50 px-4 py-2 rounded">
                                    {new Date(user?.created_at).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* AI Provider Settings */}
                    <div className="bg-surface rounded-lg p-6 shadow-sm border border-gray-200">
                        <h2 className="font-subheading text-xl font-semibold mb-2">
                            AI Provider Configuration
                        </h2>
                        <p className="text-sm text-text-muted mb-4">
                            API keys are stored in your .env.local file on the server. Contact your administrator to update keys.
                        </p>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex gap-2 mb-2">
                                <span className="text-blue-600">ℹ️</span>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-blue-900 mb-1">
                                        Current Configuration
                                    </p>
                                    <p className="text-sm text-blue-700">
                                        This dashboard currently uses server-side API keys for security.
                                        Available providers are automatically detected from your environment variables.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 space-y-3">
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                                <div>
                                    <p className="text-sm font-medium">OpenAI (GPT-4o-mini)</p>
                                    <p className="text-xs text-text-muted">Premium quality, paid</p>
                                </div>
                                <span className="text-xs px-2 py-1 bg-gray-200 rounded">
                                    {process.env.OPENAI_API_KEY ? '✓ Configured' : 'Not Set'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                                <div>
                                    <p className="text-sm font-medium">Groq (Llama 3.3 70B)</p>
                                    <p className="text-xs text-text-muted">Fast & free</p>
                                </div>
                                <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">
                                    ✓ Active
                                </span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                                <div>
                                    <p className="text-sm font-medium">Google Gemini</p>
                                    <p className="text-xs text-text-muted">Good quality, free tier</p>
                                </div>
                                <span className="text-xs px-2 py-1 bg-gray-200 rounded">
                                    {process.env.GEMINI_API_KEY ? '✓ Configured' : 'Not Set'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Preferences */}
                    <div className="bg-surface rounded-lg p-6 shadow-sm border border-gray-200">
                        <h2 className="font-subheading text-xl font-semibold mb-4">
                            Preferences
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                                    Default Content Type
                                </label>
                                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                                    <option>Blog Post</option>
                                    <option>Email Copy</option>
                                    <option>Product Description</option>
                                    <option>Social Media Post</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                                    Default Tone
                                </label>
                                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                                    <option>Professional</option>
                                    <option>Casual</option>
                                    <option>Friendly</option>
                                    <option>Formal</option>
                                    <option>Enthusiastic</option>
                                </select>
                            </div>

                            <Button variant="primary" className="mt-4">
                                Save Preferences
                            </Button>
                        </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="bg-red-50 rounded-lg p-6 border border-red-200">
                        <h2 className="font-subheading text-xl font-semibold text-red-700 mb-4">
                            Danger Zone
                        </h2>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-red-900">Clear All History</p>
                                    <p className="text-xs text-red-700">Delete all your generated content permanently</p>
                                </div>
                                <Button variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-200">
                                    Clear History
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}