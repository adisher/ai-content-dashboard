export function Footer() {
    return (
        <footer className="bg-surface border-t border-gray-200 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex justify-between items-center">
                    <div className="font-body text-sm text-text-muted">
                        © {new Date().getFullYear()} AI Dashboard. Built with Next.js & Supabase.
                    </div>
                    <div className="font-body text-sm text-text-muted">
                        Made by <span className="text-primary font-semibold">Adil</span>
                    </div>
                </div>
            </div>
        </footer>
    )
}