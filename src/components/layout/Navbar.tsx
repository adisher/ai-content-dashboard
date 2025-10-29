'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export function Navbar() {
    const pathname = usePathname()
    const router = useRouter()

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/auth/login')
    }

    return (
        <nav className="bg-surface border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link href="/dashboard" className="flex items-center space-x-2">
                        <div className="font-heading text-2xl font-bold text-primary">
                            AI Content Dashboard
                        </div>
                    </Link>

                    {/* Navigation */}
                    <div className="flex items-center space-x-6">
                        <Link
                            href="/dashboard"
                            className={`font-body text-sm ${pathname === '/dashboard'
                                    ? 'text-primary font-semibold'
                                    : 'text-text-muted hover:text-[var(--color-text)]'
                                }`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/dashboard/history"
                            className={`font-body text-sm ${pathname === '/dashboard/history'
                                    ? 'text-primary font-semibold'
                                    : 'text-text-muted hover:text-[var(--color-text)]'
                                }`}
                        >
                            History
                        </Link>
                        <Link
                            href="/dashboard/settings"
                            className={`font-body text-sm ${pathname === '/dashboard/settings'
                                    ? 'text-primary font-semibold'
                                    : 'text-text-muted hover:text-[var(--color-text)]'
                                }`}
                        >
                            Settings
                        </Link>
                        <button
                            onClick={handleSignOut}
                            className="font-body text-sm text-text-muted hover:text-[var(--color-text)]"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    )
}