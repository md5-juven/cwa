import { useState, type KeyboardEvent } from 'react'
import { X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface AppTagsInputProps {
  value: string[]
  disabled?: boolean
  onChange: (tags: string[]) => void
}

export function AppTagsInput({ value, disabled, onChange }: AppTagsInputProps) {
  const [draft, setDraft] = useState('')

  const addTag = () => {
    const next = draft.trim()
    if (!next || disabled) return
    const exists = value.some((t) => t.toLowerCase() === next.toLowerCase())
    if (!exists) onChange([...value, next])
    setDraft('')
  }

  const removeTag = (tag: string) => {
    if (disabled) return
    onChange(value.filter((t) => t !== tag))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addTag()
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type an app, then Add"
          disabled={disabled}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={addTag}
          disabled={disabled || !draft.trim()}
        >
          Add
        </Button>
      </div>
      {value.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1 pr-1">
              {tag}
              <button
                type="button"
                className="rounded-sm p-0.5 hover:bg-background/60 disabled:opacity-50"
                onClick={() => removeTag(tag)}
                disabled={disabled}
                aria-label={`Remove ${tag}`}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Add apps the captain already uses</p>
      )}
    </div>
  )
}
