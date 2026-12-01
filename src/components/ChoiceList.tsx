import { Check } from 'lucide-react'
import { useTap } from '@/hooks/useTap'
import { cn } from '@/lib/utils'

export type ChoiceOption = {
  value: string
  label: string
}

function ChoiceRow({
  option,
  active,
  multi,
  disabled,
  onToggle,
}: {
  option: ChoiceOption
  active: boolean
  multi: boolean
  disabled?: boolean
  onToggle: () => void
}) {
  const tap = useTap(onToggle)

  return (
    <button
      type="button"
      role={multi ? 'checkbox' : 'radio'}
      aria-checked={active}
      disabled={disabled}
      {...(disabled ? {} : tap)}
      className={cn(
        'flex min-h-12 w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors',
        'touch-manipulation select-none [-webkit-tap-highlight-color:transparent]',
        'disabled:opacity-50',
        active
          ? 'bg-secondary text-foreground'
          : 'text-muted-foreground active:bg-secondary/50 active:text-foreground'
      )}
    >
      <span
        className={cn(
          'flex size-5 shrink-0 items-center justify-center border',
          multi ? 'rounded-md' : 'rounded-full',
          active
            ? 'border-foreground bg-foreground text-background'
            : 'border-border bg-background/40'
        )}
        aria-hidden
      >
        {active ? <Check className="size-3.5" strokeWidth={3} /> : null}
      </span>
      <span className={cn('min-w-0 flex-1 leading-snug', active && 'font-medium')}>
        {option.label}
      </span>
    </button>
  )
}

interface ChoiceListProps {
  options: readonly ChoiceOption[] | ChoiceOption[]
  value: string | string[]
  onChange: (value: string | string[]) => void
  multi?: boolean
  disabled?: boolean
  exclusiveValue?: string
  'aria-label'?: string
}

/**
 * Single or multi select list matching CWA field styling.
 * When exclusiveValue is set (e.g. "No major problem"), choosing it clears others.
 */
export function ChoiceList({
  options,
  value,
  onChange,
  multi = false,
  disabled,
  exclusiveValue,
  'aria-label': ariaLabel,
}: ChoiceListProps) {
  const selected = multi
    ? Array.isArray(value)
      ? value
      : []
    : typeof value === 'string'
      ? value
      : ''

  const toggle = (next: string) => {
    if (!multi) {
      onChange(next)
      return
    }

    const current = Array.isArray(value) ? value : []
    if (exclusiveValue && next === exclusiveValue) {
      onChange(current.includes(exclusiveValue) ? [] : [exclusiveValue])
      return
    }

    let nextValues = current.filter((v) => v !== exclusiveValue)
    if (nextValues.includes(next)) {
      nextValues = nextValues.filter((v) => v !== next)
    } else {
      nextValues = [...nextValues, next]
    }
    onChange(nextValues)
  }

  return (
    <div
      role={multi ? 'group' : 'radiogroup'}
      aria-label={ariaLabel}
      className="flex flex-col gap-1 rounded-2xl border border-border/80 bg-muted/30 p-1.5"
    >
      {options.map((option) => {
        const active = multi
          ? (selected as string[]).includes(option.value)
          : selected === option.value
        return (
          <ChoiceRow
            key={option.value}
            option={option}
            active={active}
            multi={multi}
            disabled={disabled}
            onToggle={() => toggle(option.value)}
          />
        )
      })}
    </div>
  )
}
