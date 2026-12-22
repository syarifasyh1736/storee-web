import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'dark' | 'danger'
type Size = 'sm' | 'md' | 'lg' | 'icon'

const variants: Record<Variant, string> = {
  primary: 'bg-cobalt text-cream border-ink hover:bg-cobalt-dark',
  accent: 'bg-lime text-ink border-ink hover:bg-butter',
  outline: 'bg-cream text-ink border-ink hover:bg-butter-soft',
  ghost: 'border-transparent bg-transparent text-ink hover:bg-ink/5',
  dark: 'bg-ink text-cream border-ink hover:bg-ink/90',
  danger: 'bg-tangerine text-cream border-ink hover:bg-tangerine/90',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-[13px] gap-1.5 rounded-xl',
  md: 'h-11 px-4.5 text-sm gap-2 rounded-xl',
  lg: 'h-13 px-6 text-base gap-2.5 rounded-2xl',
  icon: 'size-10 rounded-xl justify-center',
}

interface BaseProps {
  variant?: Variant
  size?: Size
  loading?: boolean
  shadow?: boolean
  className?: string
  children?: ReactNode
}

const base =
  'inline-flex items-center justify-center border-[1.5px] font-semibold tracking-tight transition-all duration-150 select-none disabled:cursor-not-allowed disabled:opacity-50 active:translate-x-px active:translate-y-px'

export function buttonClass({ variant = 'primary', size = 'md', shadow = true, className }: BaseProps) {
  return cn(
    base,
    variants[variant],
    sizes[size],
    shadow && 'shadow-hard-sm hover:-translate-y-0.5 hover:shadow-hard active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
    className,
  )
}

export function Button({
  variant,
  size,
  loading,
  shadow,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClass({ variant, size, shadow, className })} disabled={disabled || loading} {...rest}>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  )
}

export function ButtonLink({
  to,
  variant,
  size,
  shadow,
  className,
  children,
  ...rest
}: BaseProps & { to: string } & Omit<React.ComponentProps<typeof Link>, 'to' | 'className'>) {
  return (
    <Link to={to} className={buttonClass({ variant, size, shadow, className })} {...rest}>
      {children}
    </Link>
  )
}
