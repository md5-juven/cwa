import { motion } from 'framer-motion'
import { useTap } from '@/hooks/useTap'
import { cn } from '@/lib/utils'
import type { InterestStatus } from '@/types/captain'

const OPTIONS: { value: InterestStatus; label: string }[] = [
  { value: 'Interested', label: 'Interested' },
  { value: 'Not interested', label: 'Not interested' },
]

interface InterestToggleProps {
  value: InterestStatus | ''
  disabled?: boolean
  onChange: (value: InterestStatus) => void
}

function InterestOption({
  option,
  active,
  disabled,
  onChange,
}: {
  option: (typeof OPTIONS)[number]
  active: boolean
  disabled?: boolean
  onChange: (value: InterestStatus) => void
}) {
  const tap = useTap(() => onChange(option.value))

  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      disabled={disabled}
      {...(disabled ? {} : tap)}
      className={cn(
        'relative flex h-full min-w-0 touch-manipulation items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors select-none disabled:opacity-50',
        '[-webkit-tap-highlight-color:transparent]',
        active
          ? 'text-foreground'
          : 'text-muted-foreground active:text-foreground'
      )}
    >
      {active ? (
        <motion.span
          layoutId="interest-toggle-pill"
          className="pointer-events-none absolute inset-0 rounded-lg bg-secondary ring-1 ring-foreground/15"
          transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }}
        />
      ) : null}
      <span className={cn('pointer-events-none relative z-10', active && 'font-semibold')}>
        {option.label}
      </span>
    </button>
  )
}

export function InterestToggle({ value, disabled, onChange }: InterestToggleProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Interest"
      className="grid h-12 w-full grid-cols-2 rounded-xl border border-dashed border-border bg-muted/30 p-1"
    >
      {OPTIONS.map((option) => (
        <InterestOption
          key={option.value}
          option={option}
          active={value === option.value}
          disabled={disabled}
          onChange={onChange}
        />
      ))}
    </div>
  )
}
