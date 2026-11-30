/** Local-only credentials for UI work before Google Sheets is connected. */
export const LOCAL_USER = {
  name: 'sujay',
  password: 'cwa123',
} as const

export function matchesLocalUser(name: string, password: string): boolean {
  return (
    name.trim().toLowerCase() === LOCAL_USER.name &&
    password === LOCAL_USER.password
  )
}

export function isSheetConfigured(): boolean {
  const url = import.meta.env.VITE_GOOGLE_SHEET_WEB_APP_URL as string | undefined
  return Boolean(url && !url.includes('YOUR_SCRIPT_ID'))
}
