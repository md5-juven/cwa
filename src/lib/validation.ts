import type { CaptainFormState, IncomeEntry } from '@/types/captain'

export type FormErrors = Partial<Record<keyof CaptainFormState, string>> & {
  incomes?: string
}

export function validateCaptainForm(form: CaptainFormState): FormErrors {
  const errors: FormErrors = {}

  if (form.phone.trim()) {
    const digits = form.phone.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 15) {
      errors.phone = 'Enter 10 to 15 digits'
    }
  }

  if (form.pincode.trim()) {
    const pin = form.pincode.replace(/\D/g, '')
    if (pin.length !== 6) {
      errors.pincode = 'Pin code must be 6 digits'
    }
  }

  if (!form.experienceYears.trim()) {
    errors.experienceYears = 'Experience is required'
  } else if (Number(form.experienceYears) < 0 || Number.isNaN(Number(form.experienceYears))) {
    errors.experienceYears = 'Enter a valid number of years'
  }

  if (!form.avgRidesPerDay.trim()) {
    errors.avgRidesPerDay = 'Average rides per day is required'
  } else if (Number(form.avgRidesPerDay) < 0 || Number.isNaN(Number(form.avgRidesPerDay))) {
    errors.avgRidesPerDay = 'Enter a valid number'
  }

  const filledIncomes = form.incomes.filter((entry) => entry.amount.trim())
  if (filledIncomes.length === 0) {
    errors.incomes = 'Add at least one income amount'
  } else {
    const invalid = filledIncomes.find(
      (entry) => Number(entry.amount) < 0 || Number.isNaN(Number(entry.amount))
    )
    if (invalid) {
      errors.incomes = 'Enter valid income amounts'
    } else {
      const periods = filledIncomes.map((entry) => entry.period)
      if (new Set(periods).size !== periods.length) {
        errors.incomes = 'Each income period can only be used once'
      }
    }
  }

  if (!form.happyEarningPer2Km.trim()) {
    errors.happyEarningPer2Km = 'Expected earning is required'
  } else if (
    Number(form.happyEarningPer2Km) < 0 ||
    Number.isNaN(Number(form.happyEarningPer2Km))
  ) {
    errors.happyEarningPer2Km = 'Enter a valid amount'
  }

  if (!form.waitTimePerRide.trim()) {
    errors.waitTimePerRide = 'Wait time is required'
  }

  if (form.biggestProblems.length === 0) {
    errors.biggestProblems = 'Select at least one option'
  } else if (
    form.biggestProblems.includes('Other') &&
    !form.biggestProblemsOther.trim()
  ) {
    errors.biggestProblemsOther = 'Describe the other problem'
  }

  if (!form.workDaysPerWeek) {
    errors.workDaysPerWeek = 'Select how many days they work'
  }

  if (!form.hoursPerDay) {
    errors.hoursPerDay = 'Select how many hours they drive'
  }

  if (!form.hardestPassengerTime) {
    errors.hardestPassengerTime = 'Select the hardest time to find passengers'
  }

  if (form.tryNewPlatform.length === 0) {
    errors.tryNewPlatform = 'Select at least one option'
  } else if (
    form.tryNewPlatform.includes('Other') &&
    !form.tryNewPlatformOther.trim()
  ) {
    errors.tryNewPlatformOther = 'Describe what else would help'
  }

  if (!form.interest) {
    errors.interest = 'Select interested or not interested'
  }

  return errors
}

export function serializeIncomes(incomes: IncomeEntry[]): {
  period: string
  amount: string
} {
  const filled = incomes.filter((entry) => entry.amount.trim())
  return {
    period: filled.map((entry) => entry.period).join(', '),
    amount: filled.map((entry) => entry.amount.trim()).join(', '),
  }
}

export function buildSheetRow(
  form: CaptainFormState,
  submittedBy: string
): import('@/types/captain').CaptainSheetRow {
  const income = serializeIncomes(form.incomes)
  return {
    Name: form.name.trim(),
    'Phone Number': form.phone.replace(/\D/g, ''),
    Pincode: form.pincode.replace(/\D/g, ''),
    Location: form.location.trim(),
    'Experience Years': form.experienceYears.trim(),
    'Avg Rides Per Day': form.avgRidesPerDay.trim(),
    'Income Period': income.period,
    'Income Amount': income.amount,
    'Other Apps': form.otherApps.join(', '),
    'Commission Other Apps': form.commissionOtherApps.trim(),
    'Happy Earning Per 2KM': form.happyEarningPer2Km.trim(),
    'Wait Time Per Ride': form.waitTimePerRide.trim(),
    'Biggest Problems': form.biggestProblems.join(', '),
    'Biggest Problems Other': form.biggestProblems.includes('Other')
      ? form.biggestProblemsOther.trim()
      : '',
    'Work Days Per Week': form.workDaysPerWeek,
    'Hours Per Day': form.hoursPerDay,
    'Hardest Passenger Time': form.hardestPassengerTime,
    'Try New Platform': form.tryNewPlatform.join(', '),
    'Try New Platform Other': form.tryNewPlatform.includes('Other')
      ? form.tryNewPlatformOther.trim()
      : '',
    Interest: form.interest,
    Description: form.description.trim(),
    'Submitted By': submittedBy,
  }
}
