import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Button } from './Button'

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: 'neutral' | 'success' | 'warning' | 'info' | 'danger' | 'lime' | 'tangerine'
  className?: string
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-cream text-ink-soft border-ink/15',
    success: 'bg-mint text-ink border-ink',
    warning: 'bg-butter text-ink border-ink',
    info: 'bg-cobalt-soft text-ink border-ink',
    danger: 'bg-tangerine-soft text-ink border-ink',
    lime: 'bg-lime text-ink border-ink',
    tangerine: 'bg-tangerine text-cream border-ink',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Spinner({ label = 'Memuat…', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex items-center justify-center gap-2.5 py-16 text-sm text-ink-soft', className)} role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({
  title = 'Gagal memuat data',
  description,
  onRetry,
}: {
  title?: string
  description?: string
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-[1.5px] border-dashed border-ink/25 bg-cream px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-tangerine-soft">
        <AlertTriangle className="size-6" aria-hidden />
      </span>
      <div>
        <p className="font-display text-lg font-bold">{title}</p>
        {description ? <p className="mt-1 max-w-md text-sm text-ink-soft">{description}</p> : null}
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="size-3.5" aria-hidden /> Coba lagi
        </Button>
      ) : null}
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-[1.5px] border-dashed border-ink/25 bg-cream px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-butter-soft">{icon}</span>
      <div>
        <p className="font-display text-lg font-bold">{title}</p>
        {description ? <p className="mt-1 max-w-md text-sm text-ink-soft">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-ink/8', className)} aria-hidden />
}
