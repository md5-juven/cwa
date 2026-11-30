import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const sheetUrl = env.VITE_GOOGLE_SHEET_WEB_APP_URL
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
      proxy: sheetUrl?.startsWith('http')
        ? {
            '/api/sheet': {
              target: sheetUrl,
              changeOrigin: true,
              secure: true,
              rewrite: () => '',
            },
          }
        : undefined,
    },
  }
})
