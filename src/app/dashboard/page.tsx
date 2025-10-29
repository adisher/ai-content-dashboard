'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ContentGenerator } from '@/components/ContentGenerator'

interface Stats {
    total: number
    thisWeek: number
    mostUsedType: string
}

interface RecentItem {
    id: string
    input_type: string
    input_data: string
    created_at: string
}

export default function DashboardPage() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState<Stats>({ total: 0, thisWeek: 0, mostUsedType: 'N/A' })
    const [recentItems, setRecentItems] = useState<RecentItem[]>([])

    useEffect(() => {
        loadDashboard()
    }, [])

    const loadDashboard = async () => {
        const { data: { session } } = await supabase.auth.getSession()

        if (!session) {
            router.push('/auth/login')
            return
        }

        setUser(session.user)

        // Load stats
        await loadStats(session.user.id)

        setLoading(false)
    }

    const loadStats = async (userId: string) => {
        // Get total count
        const { count: total } = await supabase
            .from('history')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)

        // Get this week's count
        const oneWeekAgo = new Date()
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

        const { count: thisWeek } = await supabase
            .from('history')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .gte('created_at', oneWeekAgo.toISOString())

        // Get all items to find most used type
        const { data: allItems } = await supabase
            .from('history')
            .select('input_type')
            .eq('user_id', userId)

        // Calculate most used type
        let mostUsedType = 'N/A'
        if (allItems && allItems.length > 0) {
            const typeCounts: Record<string, number> = {}
            allItems.forEach(item => {
                const type = item.input_type || 'other'
                typeCounts[type] = (typeCounts[type] || 0) + 1
            })
            mostUsedType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0][0]
        }

        // Get recent 3 items
        const { data: recent } = await supabase
            .from('history')
            .select('id, input_type, input_data, created_at')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(3)

        setStats({
            total: total || 0,
            thisWeek: thisWeek || 0,
            mostUsedType: mostUsedType.charAt(0).toUpperCase() + mostUsedType.slice(1)
        })

        setRecentItems(recent || [])
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        const diffMins = Math.floor(diffMs / 60000)

        if (diffMins < 60) return `${diffMins}m ago`
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
        return date.toLocaleDateString()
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

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="font-heading text-4xl font-bold text-[var(--color-text)] mb-2">
                        AI Content Dashboard
                    </h1>
                    <p className="font-body text-text-muted">
                        Welcome back, {user?.email?.split('@')[0]}! Here&apos;s your content generation overview.
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-surface p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-text-muted font-medium mb-1">
                                    Total Generations
                                </p>
                                <p className="text-3xl font-bold text-primary">
                                    {stats.total}
                                </p>
                            </div>
                            <div className="text-4xl">📊</div>
                        </div>
                    </div>

                    <div className="bg-surface p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-text-muted font-medium mb-1">
                                    This Week
                                </p>
                                <p className="text-3xl font-bold text-secondary">
                                    {stats.thisWeek}
                                </p>
                            </div>
                            <div className="text-4xl">🔥</div>
                        </div>
                    </div>

                    <div className="bg-surface p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-text-muted font-medium mb-1">
                                    Most Used
                                </p>
                                <p className="text-2xl font-bold text-accent">
                                    {stats.mostUsedType}
                                </p>
                            </div>
                            <div className="text-4xl">⭐</div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                {recentItems.length > 0 && (
                    <div className="mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-subheading text-2xl font-semibold">
                                Recent Activity
                            </h2>
                            <a
                                href="/dashboard/history"
                                className="text-sm text-primary hover:underline font-medium"
                            >
                                View All →
                            </a>
                        </div>

                        <div className="bg-surface rounded-lg shadow-sm border border-gray-200 divide-y">
                            {recentItems.map((item) => (
                                <div key={item.id} className="p-4 hover:bg-gray-50 transition">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="inline-block px-2 py-1 bg-primary text-white text-xs font-medium rounded">
                                                    {item.input_type || 'content'}
                                                </span>
                                                <span className="text-xs text-text-muted">
                                                    {formatDate(item.created_at)}
                                                </span>
                                            </div>
                                            <p className="text-sm text-[var(--color-text)] truncate">
                                                {item.input_data}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Content Generator */}
                <div>
                    <h2 className="font-subheading text-2xl font-semibold mb-6">
                        Generate New Content
                    </h2>
                    <ContentGenerator userId={user.id} />
                </div>
            </main>

            <Footer />
        </div>
    )
}