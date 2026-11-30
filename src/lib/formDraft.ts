import { INITIAL_FORM, type CaptainFormState } from '@/types/captain'

const DRAFT_KEY = 'cwa-captain-form-draft'

export type FormDraft = {
  form: CaptainFormState
  tab: string
  savedAt: number
}

function isValidForm(value: unknown): value is CaptainFormState {
  if (!value || typeof value !== 'object') return false
  const form = value as CaptainFormState
  return (
    typeof form.name === 'string' &&
    typeof form.phone === 'string' &&
    Array.isArray(form.incomes)
  )
}

export function readFormDraft(): FormDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as FormDraft
    if (!isValidForm(parsed?.form)) return null
    return {
      form: { ...INITIAL_FORM, ...parsed.form },
      tab: parsed.tab === 'experience' ? 'experience' : 'personal',
      savedAt: parsed.savedAt || Date.now(),
    }
  } catch {
    return null
  }
}

export function writeFormDraft(form: CaptainFormState, tab: string): void {
  try {
    const payload: FormDraft = {
      form,
      tab,
      savedAt: Date.now(),
    }
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(payload))
  } catch {
    // private mode / quota
  }
}

export function clearFormDraft(): void {
  try {
    sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    // ignore
  }
}
