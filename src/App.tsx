import { lazy, Suspense, useEffect, useState } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppBoot } from '@/components/AppBoot'
import { AppHeader } from '@/components/AppHeader'
import { BottomNav } from '@/components/BottomNav'
import { LoginGate } from '@/components/LoginGate'
import { FormFallback, HomeFallback } from '@/components/PageFallbacks'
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

function AuthenticatedApp() {
  const { user } = useAuth()
  const [dockOpen, setDockOpen] = useState(true)

  // Radix dialogs can leave body { pointer-events: none } if a close race fails.
  useEffect(() => {
    if (document.body.style.pointerEvents === 'none') {
      document.body.style.pointerEvents = ''
    }
  }, [user])

  if (!user) return <LoginGate />

  return (
    <>
      {/*
        Keep overflow clipping off any ancestor of the dock.
        iOS Safari breaks position:fixed hit-testing inside overflow/transform
        containers — taps miss until you tap "outside" and retry.
      */}
      <div
        className="relative w-full min-w-0 max-w-[100vw] min-h-dvh"
        style={{
          paddingBottom: dockOpen
            ? 'calc(6.5rem + env(safe-area-inset-bottom, 0px))'
            : 'calc(5.75rem + env(safe-area-inset-bottom, 0px))',
        }}
      >
        <AppHeader />
        <main className="w-full min-w-0 overflow-x-hidden">
          <Routes>
            <Route
              path="/"
              element={
                <Suspense fallback={<HomeFallback />}>
                  <HomePage />
                </Suspense>
              }
            />
            <Route
              path="/form"
              element={
                <Suspense fallback={<FormFallback />}>
                  <FormPage />
                </Suspense>
              }
            />
          </Routes>
        </main>
      </div>
      <BottomNav onOpenChange={setDockOpen} />
    </>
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
