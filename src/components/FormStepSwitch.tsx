import { cn } from '@/lib/utils'

const steps = [
  { id: 'personal', label: 'Personal', hint: 'Step 1' },
  { id: 'experience', label: 'Experience', hint: 'Step 2' },
] as const

interface FormStepSwitchProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function FormStepSwitch({ value, onChange, disabled }: FormStepSwitchProps) {
  return (
    <div className="grid grid-cols-2 gap-2 rounded-xl border bg-muted/40 p-1.5">
      {steps.map((step, index) => {
        const active = value === step.id
        return (
          <button
            key={step.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(step.id)}
            className={cn(
              'flex min-h-14 touch-manipulation flex-col items-start justify-center rounded-lg px-3.5 py-2.5 text-left transition-colors select-none disabled:opacity-50',
              active
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground active:bg-background/50 active:text-foreground'
            )}
          >
            <span className="text-[11px] font-medium uppercase tracking-[0.08em] opacity-70">
              {step.hint}
            </span>
            <span className="font-display text-sm font-semibold tracking-tight">
              {index + 1}. {step.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
