import { lazy, Suspense, useEffect, useState } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppBoot } from '@/components/AppBoot'
import { AppHeader } from '@/components/AppHeader'
import { BottomNav } from '@/components/BottomNav'
import { LoginGate } from '@/components/LoginGate'
import { Skeleton } from '@/components/ui/skeleton'
import { Toaster } from '@/components/ui/sonner'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'

const HomePage = lazy(() => import('@/pages/Home'))
const FormPage = lazy(() => import('@/pages/Form'))

const BOOT_KEY = 'cwa-session-booted'

function hasBootedThisSession() {
  try {
    return sessionStorage.getItem(BOOT_KEY) === '1'
  } catch {
    return false
  }
}

function markBooted() {
  try {
    sessionStorage.setItem(BOOT_KEY, '1')
  } catch {
    // ignore
  }
}

function PageFallback() {
  return (
    <div className="page-shell flex flex-col gap-4">
      <Skeleton className="h-8 w-40 max-w-full" />
      <Skeleton className="h-4 w-64 max-w-full" />
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <Skeleton className="h-56 w-full" />
    </div>
  )
}

function AuthenticatedApp() {
  const { user } = useAuth()
  const [dockOpen, setDockOpen] = useState(true)

  if (!user) return <LoginGate />

  return (
    <div
      className="relative w-full min-w-0 max-w-[100vw] min-h-dvh overflow-x-clip transition-[padding-bottom] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
      style={{
        paddingBottom: dockOpen
          ? 'calc(5.75rem + env(safe-area-inset-bottom, 0px))'
          : 'calc(5rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <AppHeader />
      <main className="w-full min-w-0 overflow-x-clip">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/form" element={<FormPage />} />
          </Routes>
        </Suspense>
      </main>
      <BottomNav onOpenChange={setDockOpen} />
    </div>
  )
}

function BootShell() {
  const [ready, setReady] = useState(() => hasBootedThisSession())
  const [progress, setProgress] = useState(20)

  useEffect(() => {
    if (ready) return

    const t1 = window.setTimeout(() => setProgress(72), 90)
    const t2 = window.setTimeout(() => {
      setProgress(100)
      markBooted()
      setReady(true)
    }, 420)

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [ready])

  if (!ready) return <AppBoot progress={progress} />

  return (
    <HashRouter>
      <AuthenticatedApp />
      <Toaster richColors position="top-center" closeButton />
    </HashRouter>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BootShell />
      </AuthProvider>
    </ThemeProvider>
  )
}
