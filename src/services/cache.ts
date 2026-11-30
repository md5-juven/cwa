import type { CaptainSheetRow } from '@/types/captain'

const CACHE_KEY = 'cwa-captains-cache-v1'
const CACHE_MAX_AGE_MS = 1000 * 60 * 20

export interface CaptainsCachePayload {
  savedAt: number
  rows: CaptainSheetRow[]
}

export function readCaptainsCache(): CaptainsCachePayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CaptainsCachePayload
    if (!parsed?.savedAt || !Array.isArray(parsed.rows)) return null
    if (Date.now() - parsed.savedAt > CACHE_MAX_AGE_MS) return null
    return parsed
  } catch {
    return null
  }
}

export function writeCaptainsCache(rows: CaptainSheetRow[]): void {
  try {
    const payload: CaptainsCachePayload = { rows, savedAt: Date.now() }
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // Quota / private mode
  }
}

export function appendCaptainToCache(row: CaptainSheetRow): void {
  const existing = readCaptainsCache()
  const rows = existing?.rows ? [...existing.rows, row] : [row]
  writeCaptainsCache(rows)
}

export function clearCaptainsCache(): void {
  try {
    localStorage.removeItem(CACHE_KEY)
  } catch {
    // ignore
  }
}
