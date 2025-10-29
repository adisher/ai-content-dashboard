interface ButtonProps {
    children: React.ReactNode
    onClick?: () => void
    variant?: 'primary' | 'secondary' | 'accent'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    className?: string
}

export function Button({
    children,
    onClick,
    variant = 'primary',
    type = 'button',
    disabled = false,
    className = ''
}: ButtonProps) {
    const baseStyles = 'px-6 py-3 rounded-lg font-subheading font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed'

    const variants = {
        primary: 'bg-primary text-white hover:opacity-90',
        secondary: 'bg-secondary text-white hover:opacity-90',
        accent: 'bg-accent text-[var(--color-text)] hover:opacity-90',
    }

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${baseStyles} ${variants[variant]} ${className}`}
        >
            {children}
        </button>
    )
}