import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { cn } from '../lib/utils'

type Tone = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  title: string
  description?: string
  tone: Tone
}

interface ToastContextValue {
  toast: (input: { title: string; description?: string; tone?: Tone }) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const toneStyles: Record<Tone, { icon: ReactNode; bar: string }> = {
  success: { icon: <CheckCircle2 className="size-5" aria-hidden />, bar: 'bg-lime' },
  error: { icon: <TriangleAlert className="size-5" aria-hidden />, bar: 'bg-tangerine' },
  info: { icon: <Info className="size-5" aria-hidden />, bar: 'bg-cobalt' },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback<ToastContextValue['toast']>(
    ({ title, description, tone = 'info' }) => {
      const id = nextId.current++
      setItems((current) => [...current.slice(-2), { id, title, description, tone }])
      window.setTimeout(() => dismiss(id), 4200)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-24 z-[100] flex flex-col items-end gap-2.5 sm:inset-x-auto sm:right-6 sm:bottom-6"
      >
        {items.map((item) => {
          const style = toneStyles[item.tone]
          return (
            <div
              key={item.id}
              role="status"
              className="pointer-events-auto flex w-full max-w-sm animate-pop items-start gap-3 overflow-hidden rounded-2xl border-[1.5px] border-ink bg-cream p-3.5 shadow-hard"
            >
              <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink', style.bar)}>
                {style.icon}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-sm font-bold text-ink">{item.title}</p>
                {item.description ? <p className="mt-0.5 text-[13px] leading-snug text-ink-soft">{item.description}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded-lg p-1 text-ink-soft transition hover:bg-ink/5 hover:text-ink"
                aria-label="Tutup notifikasi"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider')
  return ctx
}
