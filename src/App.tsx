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
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-40 max-w-full bg-muted" />
        <Skeleton className="h-4 w-56 max-w-full bg-muted" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Skeleton className="h-28 rounded-xl bg-muted" />
        <Skeleton className="h-28 rounded-xl bg-muted" />
        <Skeleton className="h-28 rounded-xl bg-muted" />
      </div>
      <div className="rounded-xl border bg-card p-4">
        <Skeleton className="mb-4 h-4 w-28 bg-muted" />
        <div className="mx-auto flex h-[220px] w-full max-w-[260px] items-center justify-center">
          <Skeleton className="size-[148px] rounded-full bg-muted" />
        </div>
      </div>
      <div className="rounded-xl border bg-card p-4">
        <Skeleton className="mb-4 h-4 w-36 bg-muted" />
        <div className="flex h-[240px] items-end gap-2">
          <Skeleton className="h-[40%] flex-1 rounded-t-md bg-muted" />
          <Skeleton className="h-[70%] flex-1 rounded-t-md bg-muted" />
          <Skeleton className="h-[55%] flex-1 rounded-t-md bg-muted" />
          <Skeleton className="h-[85%] flex-1 rounded-t-md bg-muted" />
          <Skeleton className="h-[45%] flex-1 rounded-t-md bg-muted" />
        </div>
      </div>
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
