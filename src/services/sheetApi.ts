import { isSheetConfigured, matchesLocalUser } from '@/config/localAuth'
import type { CaptainSheetRow } from '@/types/captain'

const WEB_APP_URL = import.meta.env.VITE_GOOGLE_SHEET_WEB_APP_URL as string | undefined
const SHEET_READY = isSheetConfigured()

const READ_URL = import.meta.env.DEV
  ? '/api/sheet'
  : ((import.meta.env.VITE_GOOGLE_SHEET_READ_URL as string | undefined) || WEB_APP_URL)

function withAction(base: string, action: string, params?: Record<string, string>): string {
  const url = new URL(base, window.location.origin)
  url.searchParams.set('action', action)
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v)
    }
  }
  return url.toString()
}

async function parseJson(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('Invalid JSON from sheet API')
  }
}

export async function verifyUser(
  name: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  // Local hardcode so UI can be used before Sheets is linked
  if (matchesLocalUser(name, password)) {
    return { ok: true }
  }

  if (!SHEET_READY) {
    return { ok: false, error: 'Incorrect name or password' }
  }

  const base = READ_URL || WEB_APP_URL
  if (!base) return { ok: false, error: 'Sheet URL is not configured' }

  try {
    const url = withAction(base, 'verifyUser', { name, password })
    const res = await fetch(url, { method: 'GET' })
    const data = (await parseJson(res)) as { success?: boolean; error?: string } | null
    if (!res.ok || data?.error) {
      return { ok: false, error: data?.error || `Request failed (${res.status})` }
    }
    if (data?.success) return { ok: true }
    return { ok: false, error: 'Login failed' }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' }
  }
}

export async function getCaptainsData(): Promise<{
  ok: boolean
  rows?: CaptainSheetRow[]
  error?: string
}> {
  if (!SHEET_READY) {
    return { ok: true, rows: [] }
  }

  const base = READ_URL || WEB_APP_URL
  if (!base) return { ok: false, error: 'Sheet URL is not configured' }

  try {
    const url = withAction(base, 'captains')
    const res = await fetch(url, { method: 'GET' })
    const data = (await parseJson(res)) as {
      rows?: CaptainSheetRow[]
      error?: string
    } | null

    if (!res.ok || data?.error) {
      return { ok: false, error: data?.error || `Request failed (${res.status})` }
    }
    return { ok: true, rows: data?.rows || [] }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' }
  }
}

export async function submitCaptain(
  row: CaptainSheetRow
): Promise<{ ok: boolean; error?: string; submittedAt?: string }> {
  if (!SHEET_READY) {
    // Local UI mode: succeed and rely on client cache
    return { ok: true, submittedAt: new Date().toISOString() }
  }

  // In dev, POST through the Vite proxy to avoid Apps Script CORS/redirects.
  const postUrl = import.meta.env.DEV ? '/api/sheet' : WEB_APP_URL
  if (!postUrl) {
    return { ok: false, error: 'Sheet URL is not configured' }
  }

  try {
    const res = await fetch(postUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'addCaptain', row }),
    })

    // Apps Script may redirect; try to read JSON when CORS allows it
    try {
      const data = (await parseJson(res)) as {
        success?: boolean
        error?: string
        submittedAt?: string
      } | null
      if (data?.error) return { ok: false, error: data.error }
      if (data?.success) return { ok: true, submittedAt: data.submittedAt }
    } catch {
      // Opaque / redirect body: treat HTTP 200-ish or completed fetch as success
    }

    if (res.type === 'opaque' || res.ok || res.status === 0) {
      return { ok: true }
    }
    return { ok: false, error: `Submit failed (${res.status})` }
  } catch (err) {
    // Fallback no-cors POST if CORS blocks (production direct URL only)
    if (!WEB_APP_URL || import.meta.env.DEV) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Network error',
      }
    }
    try {
      await fetch(WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'addCaptain', row }),
      })
      return { ok: true }
    } catch (fallbackErr) {
      return {
        ok: false,
        error:
          fallbackErr instanceof Error
            ? fallbackErr.message
            : err instanceof Error
              ? err.message
              : 'Network error',
      }
    }
  }
}
