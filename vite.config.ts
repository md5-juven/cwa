import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const sheetUrl = env.VITE_GOOGLE_SHEET_WEB_APP_URL
  const sheet = sheetUrl?.startsWith('http') ? new URL(sheetUrl) : null
  const base = env.VITE_BASE_PATH ?? '/'

  return {
    base,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(rootDir, './src'),
      },
    },
    server: {
      // Listen on IPv4 + LAN so iOS Simulator / physical iPad can reach the app.
      host: true,
      port: 5173,
      strictPort: true,
      proxy: sheet
        ? {
            '/api/sheet': {
              target: sheet.origin,
              changeOrigin: true,
              secure: true,
              // Apps Script returns 302 → googleusercontent; follow on the proxy
              // so the browser stays same-origin and keeps query params.
              followRedirects: true,
              rewrite: (requestPath) =>
                requestPath.replace(/^\/api\/sheet/, sheet.pathname),
            },
          }
        : undefined,
    },
  }
})
