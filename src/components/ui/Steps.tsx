import { Check } from 'lucide-react'
import { cn } from '../../lib/utils'

const SHOPPING_STEPS = [
  { id: 1, label: 'Pilih produk' },
  { id: 2, label: 'Keranjang' },
  { id: 3, label: 'Checkout' },
  { id: 4, label: 'Bayar' },
  { id: 5, label: 'Selesai' },
] as const

/**
 * Indikator posisi pembeli dalam alur belanja.
 * `current` = langkah yang sedang dikerjakan (1–5); `allDone` = seluruh langkah selesai.
 */
export function ShoppingSteps({ current, allDone = false }: { current: number; allDone?: boolean }) {
  const activeStep = SHOPPING_STEPS.find((step) => step.id === current) ?? SHOPPING_STEPS[0]
  return (
    <nav aria-label="Langkah belanja" className="rounded-2xl border-[1.5px] border-ink bg-cream px-4 py-3 shadow-hard-sm sm:px-5">
      {/* Mobile: ringkas satu baris */}
      <p className="flex flex-wrap items-center justify-between gap-2 text-sm sm:hidden">
        <span className="font-semibold">
          Langkah {current} dari {SHOPPING_STEPS.length}
        </span>
        <span className="rounded-full border-[1.5px] border-ink bg-lime px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase">
          {allDone ? 'Selesai' : activeStep.label}
        </span>
      </p>

      {/* Desktop: semua langkah */}
      <ol className="hidden items-center gap-1.5 sm:flex">
        {SHOPPING_STEPS.map((step, index) => {
          const done = allDone || step.id < current
          const active = !allDone && step.id === current
          return (
            <li key={step.id} className="flex flex-1 items-center gap-1.5 last:flex-none">
              <span
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'flex items-center gap-2 rounded-xl border-[1.5px] px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap transition',
                  done && 'border-ink bg-lime',
                  active && 'border-ink bg-ink text-cream shadow-hard-sm',
                  !done && !active && 'border-ink/15 bg-paper text-ink-soft',
                )}
              >
                <span
                  className={cn(
                    'flex size-5 items-center justify-center rounded-full border-[1.5px] font-mono text-[10px] font-bold',
                    done && 'border-ink bg-cream text-ink',
                    active && 'border-cream bg-cream text-ink',
                    !done && !active && 'border-ink/25',
                  )}
                >
                  {done ? <Check className="size-3" aria-hidden /> : step.id}
                </span>
                {step.label}
              </span>
              {index < SHOPPING_STEPS.length - 1 ? (
                <span className={cn('h-[1.5px] min-w-2 flex-1', done ? 'bg-ink' : 'bg-ink/15')} aria-hidden />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
