export type IncomePeriod = 'Daily' | 'Weekly' | 'Monthly'
export type InterestStatus = 'Interested' | 'Not interested'

export interface IncomeEntry {
  period: IncomePeriod
  amount: string
}

export const INCOME_PERIODS: IncomePeriod[] = ['Daily', 'Weekly', 'Monthly']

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
  interest: '',
  description: '',
}
