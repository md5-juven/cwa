import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { AppTagsInput } from '@/components/AppTagsInput'
import { ChoiceList } from '@/components/ChoiceList'
import { FormStepSwitch } from '@/components/FormStepSwitch'
import { LocationCapture } from '@/components/LocationCapture'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { InterestToggle } from '@/components/InterestToggle'
import { useAuth } from '@/context/AuthContext'
import { clearFormDraft, readFormDraft, writeFormDraft } from '@/lib/formDraft'
import { buildSheetRow, validateCaptainForm } from '@/lib/validation'
import { appendCaptainToCache } from '@/services/cache'
import { submitCaptain } from '@/services/sheetApi'
import {
  BIGGEST_PROBLEM_OPTIONS,
  HARDEST_PASSENGER_TIME_OPTIONS,
  HOURS_PER_DAY_OPTIONS,
  INCOME_PERIODS,
  INITIAL_FORM,
  TRY_NEW_PLATFORM_OPTIONS,
  WORK_DAYS_OPTIONS,
  type CaptainFormState,
  type HardestPassengerTime,
  type HoursPerDay,
  type IncomePeriod,
  type WorkDaysPerWeek,
} from '@/types/captain'

type SubmitStatus = 'idle' | 'loading' | 'done' | 'error'

export default function FormPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const draft = readFormDraft()
  const [tab, setTab] = useState(draft?.tab ?? 'personal')
  const [form, setForm] = useState<CaptainFormState>(draft?.form ?? INITIAL_FORM)
  const [touched, setTouched] = useState<Partial<Record<keyof CaptainFormState, boolean>>>({})
  const [errors, setErrors] = useState<Partial<Record<keyof CaptainFormState, string>>>({})
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('idle')
  const [submitError, setSubmitError] = useState('')

  // Keep draft across mobile permission prompts / accidental reloads
  useEffect(() => {
    if (submitStatus === 'done') return
    writeFormDraft(form, tab)
  }, [form, tab, submitStatus])

  const update = <K extends keyof CaptainFormState>(key: K, value: CaptainFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const markTouched = (key: keyof CaptainFormState) => {
    setTouched((prev) => ({ ...prev, [key]: true }))
  }

  const showError = (key: keyof CaptainFormState) =>
    touched[key] && errors[key] ? errors[key] : ''

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitStatus === 'loading') return

    const nextErrors = validateCaptainForm(form)
    setErrors(nextErrors)
    setTouched({
      experienceYears: true,
      avgRidesPerDay: true,
      incomes: true,
      happyEarningPer2Km: true,
      waitTimePerRide: true,
      biggestProblems: true,
      biggestProblemsOther: true,
      workDaysPerWeek: true,
      hoursPerDay: true,
      hardestPassengerTime: true,
      tryNewPlatform: true,
      tryNewPlatformOther: true,
      interest: true,
      phone: true,
      pincode: true,
    })

    if (Object.keys(nextErrors).length > 0) {
      const personalKeys: (keyof CaptainFormState)[] = ['phone', 'pincode']
      const hasPersonal = personalKeys.some((k) => nextErrors[k])
      const hasExperience = Object.keys(nextErrors).some(
        (k) => !personalKeys.includes(k as keyof CaptainFormState)
      )
      if (hasExperience) setTab('experience')
      else if (hasPersonal) setTab('personal')
      toast.error('Fix the highlighted fields')
      return
    }

    setSubmitStatus('loading')
    setSubmitError('')
    const row = buildSheetRow(form, user || '')
    const result = await submitCaptain(row)

    if (!result.ok) {
      setSubmitStatus('error')
      setSubmitError(result.error || 'Failed to submit')
      toast.error(result.error || 'Failed to submit')
      return
    }

    appendCaptainToCache({
      ...row,
      'Submitted At': result.submittedAt || new Date().toISOString(),
    })
    clearFormDraft()
    setForm(INITIAL_FORM)
    setTab('personal')
    setSubmitStatus('done')
    toast.success('Captain saved')
    setTimeout(() => navigate('/', { replace: true }), 900)
  }

  const busy = submitStatus === 'loading' || submitStatus === 'done'

  const usedIncomePeriods = new Set(form.incomes.map((entry) => entry.period))
  const availableIncomePeriods = INCOME_PERIODS.filter((period) => !usedIncomePeriods.has(period))

  const updateIncome = (index: number, patch: Partial<(typeof form.incomes)[number]>) => {
    update(
      'incomes',
      form.incomes.map((entry, i) => (i === index ? { ...entry, ...patch } : entry))
    )
  }

  const addIncome = () => {
    const nextPeriod = availableIncomePeriods[0]
    if (!nextPeriod) return
    update('incomes', [...form.incomes, { period: nextPeriod, amount: '' }])
  }

  const removeIncome = (index: number) => {
    if (form.incomes.length <= 1) return
    update(
      'incomes',
      form.incomes.filter((_, i) => i !== index)
    )
  }

  return (
    <div className="page-shell">
      <header className="mb-5 min-w-0">
        <h1 className="text-[1.5rem] font-semibold leading-tight sm:text-[1.65rem]">
          Add captain
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Record profile and experience details from your conversation.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormStepSwitch value={tab} onChange={setTab} disabled={busy} />

        {tab === 'personal' ? (
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  disabled={busy}
                  placeholder="Captain name"
                />
                <FieldDescription>Optional</FieldDescription>
              </Field>

              <Field data-invalid={!!showError('phone') || undefined}>
                <FieldLabel htmlFor="phone">Phone number</FieldLabel>
                <Input
                  id="phone"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value.replace(/[^\d+\s-]/g, ''))}
                  onBlur={() => markTouched('phone')}
                  disabled={busy}
                  placeholder="10-digit number"
                  aria-invalid={!!showError('phone')}
                />
                {showError('phone') ? <FieldError>{showError('phone')}</FieldError> : (
                  <FieldDescription>Optional</FieldDescription>
                )}
              </Field>

              <Field data-invalid={!!showError('pincode') || undefined}>
                <FieldLabel htmlFor="pincode">Pin code</FieldLabel>
                <Input
                  id="pincode"
                  inputMode="numeric"
                  value={form.pincode}
                  onChange={(e) => update('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                  onBlur={() => markTouched('pincode')}
                  disabled={busy}
                  placeholder="6 digits"
                  aria-invalid={!!showError('pincode')}
                 
                />
                {showError('pincode') ? <FieldError>{showError('pincode')}</FieldError> : (
                  <FieldDescription>Optional</FieldDescription>
                )}
              </Field>

              <Field>
                <FieldLabel>Location</FieldLabel>
                <LocationCapture
                  latitude={form.latitude}
                  longitude={form.longitude}
                  location={form.location}
                  disabled={busy}
                  onCapture={({ latitude, longitude, location }) => {
                    setForm((prev) => {
                      const next = { ...prev, latitude, longitude, location }
                      // Persist immediately; iOS may reload after granting location
                      writeFormDraft(next, tab)
                      return next
                    })
                  }}
                />
                <FieldDescription>Optional</FieldDescription>
              </Field>

              <Button type="button" className="w-full" size="lg" onClick={() => setTab('experience')} disabled={busy}>
                Continue to experience
              </Button>
            </FieldGroup>
        ) : (
            <FieldGroup>
              <Field data-invalid={!!showError('experienceYears') || undefined}>
                <FieldLabel htmlFor="experienceYears">Driving experience (years)</FieldLabel>
                <Input
                  id="experienceYears"
                  inputMode="decimal"
                  value={form.experienceYears}
                  onChange={(e) => update('experienceYears', e.target.value)}
                  onBlur={() => markTouched('experienceYears')}
                  disabled={busy}
                  placeholder="e.g. 3"
                  aria-invalid={!!showError('experienceYears')}
                 
                />
                {showError('experienceYears') ? (
                  <FieldError>{showError('experienceYears')}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={!!showError('avgRidesPerDay') || undefined}>
                <FieldLabel htmlFor="avgRidesPerDay">Average rides per day</FieldLabel>
                <Input
                  id="avgRidesPerDay"
                  inputMode="numeric"
                  value={form.avgRidesPerDay}
                  onChange={(e) => update('avgRidesPerDay', e.target.value)}
                  onBlur={() => markTouched('avgRidesPerDay')}
                  disabled={busy}
                  placeholder="e.g. 12"
                  aria-invalid={!!showError('avgRidesPerDay')}
                 
                />
                {showError('avgRidesPerDay') ? (
                  <FieldError>{showError('avgRidesPerDay')}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={!!showError('incomes') || undefined}>
                <FieldLabel>Income</FieldLabel>
                <FieldDescription>
                  Add Daily, Weekly, or Monthly. Enter one or more.
                </FieldDescription>
                <div className="flex flex-col gap-2.5">
                  {form.incomes.map((entry, index) => {
                    const periodOptions = INCOME_PERIODS.filter(
                      (period) =>
                        period === entry.period || !usedIncomePeriods.has(period)
                    )
                    return (
                      <div
                        key={`${entry.period}-${index}`}
                        className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto] items-center gap-2"
                      >
                        <Select
                          value={entry.period}
                          onValueChange={(v) =>
                            updateIncome(index, { period: v as IncomePeriod })
                          }
                          disabled={busy}
                        >
                          <SelectTrigger
                            className="w-full min-w-0"
                            aria-label={`Income period ${index + 1}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {periodOptions.map((period) => (
                                <SelectItem key={period} value={period}>
                                  {period}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <Input
                          id={`income-amount-${index}`}
                          inputMode="numeric"
                          value={entry.amount}
                          onChange={(e) => updateIncome(index, { amount: e.target.value })}
                          onBlur={() => markTouched('incomes')}
                          disabled={busy}
                          placeholder="₹ amount"
                          className="min-w-0"
                          aria-label={`${entry.period} income amount`}
                          aria-invalid={!!showError('incomes')}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="shrink-0"
                          disabled={busy || form.incomes.length <= 1}
                          onClick={() => removeIncome(index)}
                          aria-label={`Remove ${entry.period} income`}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    )
                  })}
                </div>
                {availableIncomePeriods.length > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-1 w-full"
                    disabled={busy}
                    onClick={addIncome}
                  >
                    <Plus />
                    Add {availableIncomePeriods[0]} income
                  </Button>
                ) : null}
                {showError('incomes') ? <FieldError>{showError('incomes')}</FieldError> : null}
              </Field>

              <Field>
                <FieldLabel>Other apps used</FieldLabel>
                <AppTagsInput
                  value={form.otherApps}
                  onChange={(tags) => update('otherApps', tags)}
                  disabled={busy}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="commission">Commission to other apps</FieldLabel>
                <Input
                  id="commission"
                  value={form.commissionOtherApps}
                  onChange={(e) => update('commissionOtherApps', e.target.value)}
                  disabled={busy}
                  placeholder="e.g. 20% or ₹40"
                 
                />
                <FieldDescription>Optional</FieldDescription>
              </Field>

              <Field data-invalid={!!showError('happyEarningPer2Km') || undefined}>
                <FieldLabel htmlFor="happyEarning">Happy earning per 2 km</FieldLabel>
                <Input
                  id="happyEarning"
                  inputMode="numeric"
                  value={form.happyEarningPer2Km}
                  onChange={(e) => update('happyEarningPer2Km', e.target.value)}
                  onBlur={() => markTouched('happyEarningPer2Km')}
                  disabled={busy}
                  placeholder="Expected ₹ for 2 km"
                  aria-invalid={!!showError('happyEarningPer2Km')}
                 
                />
                {showError('happyEarningPer2Km') ? (
                  <FieldError>{showError('happyEarningPer2Km')}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={!!showError('waitTimePerRide') || undefined}>
                <FieldLabel htmlFor="waitTime">Wait time per ride</FieldLabel>
                <Input
                  id="waitTime"
                  value={form.waitTimePerRide}
                  onChange={(e) => update('waitTimePerRide', e.target.value)}
                  onBlur={() => markTouched('waitTimePerRide')}
                  disabled={busy}
                  placeholder="e.g. 5 min"
                  aria-invalid={!!showError('waitTimePerRide')}
                />
                {showError('waitTimePerRide') ? (
                  <FieldError>{showError('waitTimePerRide')}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={!!showError('biggestProblems') || undefined}>
                <FieldLabel>Biggest problems with apps</FieldLabel>
                <FieldDescription>Select all that apply</FieldDescription>
                <ChoiceList
                  multi
                  aria-label="Biggest problems with apps"
                  options={BIGGEST_PROBLEM_OPTIONS.map((label) => ({
                    value: label,
                    label,
                  }))}
                  value={form.biggestProblems}
                  exclusiveValue="No major problem"
                  disabled={busy}
                  onChange={(value) => {
                    update('biggestProblems', value as string[])
                    markTouched('biggestProblems')
                  }}
                />
                {showError('biggestProblems') ? (
                  <FieldError>{showError('biggestProblems')}</FieldError>
                ) : null}
              </Field>

              {form.biggestProblems.includes('Other') ? (
                <Field data-invalid={!!showError('biggestProblemsOther') || undefined}>
                  <FieldLabel htmlFor="biggestProblemsOther">Other problem</FieldLabel>
                  <Input
                    id="biggestProblemsOther"
                    value={form.biggestProblemsOther}
                    onChange={(e) => update('biggestProblemsOther', e.target.value)}
                    onBlur={() => markTouched('biggestProblemsOther')}
                    disabled={busy}
                    placeholder="Describe the other problem"
                    aria-invalid={!!showError('biggestProblemsOther')}
                  />
                  {showError('biggestProblemsOther') ? (
                    <FieldError>{showError('biggestProblemsOther')}</FieldError>
                  ) : null}
                </Field>
              ) : null}

              <Field data-invalid={!!showError('workDaysPerWeek') || undefined}>
                <FieldLabel>How many days do you work per week?</FieldLabel>
                <ChoiceList
                  aria-label="Work days per week"
                  options={WORK_DAYS_OPTIONS.map((label) => ({
                    value: label,
                    label,
                  }))}
                  value={form.workDaysPerWeek}
                  disabled={busy}
                  onChange={(value) => {
                    update('workDaysPerWeek', value as WorkDaysPerWeek)
                    markTouched('workDaysPerWeek')
                  }}
                />
                {showError('workDaysPerWeek') ? (
                  <FieldError>{showError('workDaysPerWeek')}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={!!showError('hoursPerDay') || undefined}>
                <FieldLabel>How many hours do you drive per day?</FieldLabel>
                <ChoiceList
                  aria-label="Hours driven per day"
                  options={HOURS_PER_DAY_OPTIONS.map((label) => ({
                    value: label,
                    label,
                  }))}
                  value={form.hoursPerDay}
                  disabled={busy}
                  onChange={(value) => {
                    update('hoursPerDay', value as HoursPerDay)
                    markTouched('hoursPerDay')
                  }}
                />
                {showError('hoursPerDay') ? (
                  <FieldError>{showError('hoursPerDay')}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={!!showError('hardestPassengerTime') || undefined}>
                <FieldLabel>When is it hardest to find passengers?</FieldLabel>
                <ChoiceList
                  aria-label="Hardest time to find passengers"
                  options={HARDEST_PASSENGER_TIME_OPTIONS.map((label) => ({
                    value: label,
                    label,
                  }))}
                  value={form.hardestPassengerTime}
                  disabled={busy}
                  onChange={(value) => {
                    update('hardestPassengerTime', value as HardestPassengerTime)
                    markTouched('hardestPassengerTime')
                  }}
                />
                {showError('hardestPassengerTime') ? (
                  <FieldError>{showError('hardestPassengerTime')}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={!!showError('tryNewPlatform') || undefined}>
                <FieldLabel>What would make you try a new platform?</FieldLabel>
                <FieldDescription>Select all that apply</FieldDescription>
                <ChoiceList
                  multi
                  aria-label="Reasons to try a new platform"
                  options={TRY_NEW_PLATFORM_OPTIONS.map((label) => ({
                    value: label,
                    label,
                  }))}
                  value={form.tryNewPlatform}
                  disabled={busy}
                  onChange={(value) => {
                    update('tryNewPlatform', value as string[])
                    markTouched('tryNewPlatform')
                  }}
                />
                {showError('tryNewPlatform') ? (
                  <FieldError>{showError('tryNewPlatform')}</FieldError>
                ) : null}
              </Field>

              {form.tryNewPlatform.includes('Other') ? (
                <Field data-invalid={!!showError('tryNewPlatformOther') || undefined}>
                  <FieldLabel htmlFor="tryNewPlatformOther">Other reason</FieldLabel>
                  <Input
                    id="tryNewPlatformOther"
                    value={form.tryNewPlatformOther}
                    onChange={(e) => update('tryNewPlatformOther', e.target.value)}
                    onBlur={() => markTouched('tryNewPlatformOther')}
                    disabled={busy}
                    placeholder="Describe what else would help"
                    aria-invalid={!!showError('tryNewPlatformOther')}
                  />
                  {showError('tryNewPlatformOther') ? (
                    <FieldError>{showError('tryNewPlatformOther')}</FieldError>
                  ) : null}
                </Field>
              ) : null}

              <Field data-invalid={!!showError('interest') || undefined}>
                <FieldLabel>Interest</FieldLabel>
                <InterestToggle
                  value={form.interest}
                  disabled={busy}
                  onChange={(v) => {
                    update('interest', v)
                    markTouched('interest')
                  }}
                />
                {showError('interest') ? <FieldError>{showError('interest')}</FieldError> : null}
              </Field>

              <Field>
                <FieldLabel htmlFor="description">Description</FieldLabel>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  disabled={busy}
                  placeholder="Extra notes from the conversation"
                  className="min-h-24"
                />
                <FieldDescription>Optional</FieldDescription>
              </Field>

              {submitError ? <FieldError>{submitError}</FieldError> : null}

              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  size="lg"
                  onClick={() => setTab('personal')}
                  disabled={busy}
                >
                  Back
                </Button>
                <Button type="submit" className="flex-1" size="lg" disabled={busy}>
                  {submitStatus === 'loading' ? <Spinner /> : null}
                  {submitStatus === 'done'
                    ? 'Saved'
                    : submitStatus === 'loading'
                      ? 'Saving'
                      : 'Submit'}
                </Button>
              </div>
            </FieldGroup>
        )}
      </form>
    </div>
  )
}
