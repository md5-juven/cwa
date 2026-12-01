export type IncomePeriod = 'Daily' | 'Weekly' | 'Monthly'
export type InterestStatus = 'Interested' | 'Not interested'

export interface IncomeEntry {
  period: IncomePeriod
  amount: string
}

export const INCOME_PERIODS: IncomePeriod[] = ['Daily', 'Weekly', 'Monthly']

export const BIGGEST_PROBLEM_OPTIONS = [
  'High fees/commission',
  'Low ride fares',
  'Customer cancellations',
  'Waiting time',
  'Payment delays',
  'Customer support',
  'App technical problems',
  'Final trips returning vacant during night hours',
  'No major problem',
  'Other',
] as const

export const WORK_DAYS_OPTIONS = [
  '1–3 days',
  '4–5 days',
  '6 days',
  '7 days',
] as const

export const HOURS_PER_DAY_OPTIONS = [
  'Less than 4 hours',
  '4–8 hours',
  '8–12 hours',
  'More than 12 hours',
] as const

export const HARDEST_PASSENGER_TIME_OPTIONS = [
  'Early morning',
  'Midday',
  'Evening',
  'Late night',
] as const

export const TRY_NEW_PLATFORM_OPTIONS = [
  'More rides',
  'Lower fees',
  'Transparent pricing',
  'Fast payouts',
  'Reliable support',
  'No penalties',
  'Safety features',
  'Other',
] as const

export type WorkDaysPerWeek = (typeof WORK_DAYS_OPTIONS)[number] | ''
export type HoursPerDay = (typeof HOURS_PER_DAY_OPTIONS)[number] | ''
export type HardestPassengerTime = (typeof HARDEST_PASSENGER_TIME_OPTIONS)[number] | ''

export interface CaptainFormState {
  name: string
  phone: string
  pincode: string
  latitude: number | null
  longitude: number | null
  location: string
  experienceYears: string
  avgRidesPerDay: string
  incomes: IncomeEntry[]
  otherApps: string[]
  commissionOtherApps: string
  happyEarningPer2Km: string
  waitTimePerRide: string
  biggestProblems: string[]
  biggestProblemsOther: string
  workDaysPerWeek: WorkDaysPerWeek
  hoursPerDay: HoursPerDay
  hardestPassengerTime: HardestPassengerTime
  tryNewPlatform: string[]
  tryNewPlatformOther: string
  interest: InterestStatus | ''
  description: string
}

export interface CaptainSheetRow {
  Name: string
  'Phone Number': string
  Pincode: string
  Location: string
  'Experience Years': string
  'Avg Rides Per Day': string
  'Income Period': string
  'Income Amount': string
  'Other Apps': string
  'Commission Other Apps': string
  'Happy Earning Per 2KM': string
  'Wait Time Per Ride': string
  'Biggest Problems': string
  'Biggest Problems Other': string
  'Work Days Per Week': string
  'Hours Per Day': string
  'Hardest Passenger Time': string
  'Try New Platform': string
  'Try New Platform Other': string
  Interest: string
  Description: string
  'Submitted At'?: string
  'Submitted By'?: string
}

export const CAPTAIN_HEADERS = [
  'Name',
  'Phone Number',
  'Pincode',
  'Location',
  'Experience Years',
  'Avg Rides Per Day',
  'Income Period',
  'Income Amount',
  'Other Apps',
  'Commission Other Apps',
  'Happy Earning Per 2KM',
  'Wait Time Per Ride',
  'Biggest Problems',
  'Biggest Problems Other',
  'Work Days Per Week',
  'Hours Per Day',
  'Hardest Passenger Time',
  'Try New Platform',
  'Try New Platform Other',
  'Interest',
  'Description',
  'Submitted At',
  'Submitted By',
] as const

export const INITIAL_FORM: CaptainFormState = {
  name: '',
  phone: '',
  pincode: '',
  latitude: null,
  longitude: null,
  location: '',
  experienceYears: '',
  avgRidesPerDay: '',
  incomes: [{ period: 'Monthly', amount: '' }],
  otherApps: [],
  commissionOtherApps: '',
  happyEarningPer2Km: '',
  waitTimePerRide: '',
  biggestProblems: [],
  biggestProblemsOther: '',
  workDaysPerWeek: '',
  hoursPerDay: '',
  hardestPassengerTime: '',
  tryNewPlatform: [],
  tryNewPlatformOther: '',
  interest: '',
  description: '',
}
