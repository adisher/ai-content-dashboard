'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

interface HistoryItem {
    id: string
    project_type: string
    input_type: string | null
    input_data: string
    output_data: string
    created_at: string
}

export default function HistoryPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [history, setHistory] = useState<HistoryItem[]>([])
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        loadHistory()
    }, [])

    const loadHistory = async () => {
        // Check authentication
        const { data: { session } } = await supabase.auth.getSession()

        if (!session) {
            router.push('/auth/login')
            return
        }

        setUser(session.user)

        // Load history with user filter
        const { data, error } = await supabase
            .from('history')
            .select('*')
            .eq('user_id', session.user.id)
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error loading history:', error)
        } else {
            setHistory(data || [])
        }

        setLoading(false)
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const deleteItem = async (id: string) => {
        const confirmDelete = confirm('Are you sure you want to delete this item?')
        if (!confirmDelete) return

        const { error } = await supabase
            .from('history')
            .delete()
            .eq('id', id)

        if (!error) {
            setHistory(history.filter(item => item.id !== id))
        } else {
            alert('Failed to delete item')
        }
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        alert('Copied to clipboard!')
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="font-heading text-4xl font-bold text-[var(--color-text)] mb-2">
                        Generation History
                    </h1>
                    <p className="font-body text-text-muted">
                        View and manage all your AI-generated content
                    </p>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <p className="text-text-muted">Loading history...</p>
                    </div>
                ) : history.length === 0 ? (
                    <div className="bg-surface rounded-lg p-12 text-center shadow-sm border border-gray-200">
                        <div className="text-6xl mb-4">📝</div>
                        <h3 className="font-subheading text-xl font-semibold mb-2">
                            No Generations Yet
                        </h3>
                        <p className="text-text-muted text-sm mb-6">
                            Start generating content to see your history here
                        </p>
                        <a
                            href="/dashboard"
                            className="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:opacity-90 transition"
                        >
                            Generate Your First Content
                        </a>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {history.map((item) => (
                            <div
                                key={item.id}
                                className="bg-surface rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex gap-2 flex-wrap">
                                        <span className="inline-block px-3 py-1 bg-primary text-white text-xs font-medium rounded-full">
                                            {item.input_type || 'content'}
                                        </span>
                                        <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                                            {formatDate(item.created_at)}
                                        </span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => copyToClipboard(item.output_data)}
                                            className="text-primary hover:text-opacity-80 text-sm font-medium"
                                        >
                                            Copy
                                        </button>
                                        <button
                                            onClick={() => deleteItem(item.id)}
                                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm font-semibold text-[var(--color-text)] mb-1">
                                            Topic:
                                        </p>
                                        <p className="text-sm text-text-muted bg-gray-50 p-3 rounded">
                                            {item.input_data}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-[var(--color-text)] mb-1">
                                            Generated Content:
                                        </p>
                                        <div className="text-sm text-text-muted bg-gray-50 p-4 rounded max-h-60 overflow-y-auto">
                                            <p className="whitespace-pre-wrap">{item.output_data}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            <Footer />
        </div>
    )
}