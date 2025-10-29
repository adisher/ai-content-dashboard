interface CardProps {
    children: React.ReactNode
    className?: string
    title?: string
}

export function Card({ children, className = '', title }: CardProps) {
    return (
        <div className={`bg-surface rounded-lg p-6 shadow-sm ${className}`}>
            {title && (
                <h3 className="font-subheading text-xl font-semibold mb-4 text-[var(--color-text)]">
                    {title}
                </h3>
            )}
            {children}
        </div>
    )
}