import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ClipboardList, LayoutDashboard, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const items = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/form', label: 'Form', icon: ClipboardList, end: false },
] as const

const DOCK_KEY = 'cwa-dock-minimized'

function readMinimized(): boolean {
  try {
    return sessionStorage.getItem(DOCK_KEY) === '1'
  } catch {
    return false
  }
}

function writeMinimized(value: boolean) {
  try {
    sessionStorage.setItem(DOCK_KEY, value ? '1' : '0')
  } catch {
    // ignore
  }
}

interface BottomNavProps {
  onOpenChange?: (open: boolean) => void
}

export function BottomNav({ onOpenChange }: BottomNavProps) {
  const location = useLocation()
  const [minimized, setMinimized] = useState(() => readMinimized() || location.pathname === '/form')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    // Form: tuck the dock away so fields stay clear
    if (location.pathname === '/form') {
      setMinimized(true)
      writeMinimized(true)
      return
    }
    // Home: bring the dock back
    setMinimized(false)
    writeMinimized(false)
  }, [location.pathname])

  useEffect(() => {
    onOpenChange?.(!minimized)
  }, [minimized, onOpenChange])

  const minimize = () => {
    setMinimized(true)
    writeMinimized(true)
  }

  const expand = () => {
    setMinimized(false)
    writeMinimized(false)
  }

  const dock = (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pt-2 sm:px-4"
      style={{
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="relative mx-auto w-full min-w-0 max-w-lg sm:max-w-xl md:max-w-2xl">
        <AnimatePresence initial={false} mode="popLayout">
          {minimized ? (
            <motion.div
              key="dock-fab"
              initial={{ opacity: 0, y: 14, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.92 }}
              transition={{
                duration: 0.28,
                ease: [0.4, 0, 0.2, 1],
              }}
              className="pointer-events-auto flex justify-center"
            >
              <Button
                type="button"
                size="icon"
                variant="secondary"
                onClick={expand}
                aria-label="Open navigation"
                className="size-14 rounded-full border border-border/80 bg-card/95 shadow-[0_10px_40px_rgb(0_0_0/0.55),0_0_0_1px_rgb(255_255_255/0.06)] backdrop-blur-xl"
              >
                <Menu className="size-5" />
              </Button>
            </motion.div>
          ) : (
            <motion.nav
              key="dock-bar"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{
                duration: 0.3,
                ease: [0.4, 0, 0.2, 1],
              }}
              className="pointer-events-auto origin-bottom"
              aria-label="Main"
            >
              <div
                className={cn(
                  'relative flex w-full min-w-0 items-stretch gap-1 rounded-2xl border border-white/10 bg-card/95 p-1.5 backdrop-blur-xl',
                  'shadow-[0_12px_40px_rgb(0_0_0/0.55),0_4px_16px_rgb(0_0_0/0.35),inset_0_1px_0_rgb(255_255_255/0.08)]'
                )}
              >
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-xs font-medium transition-colors sm:min-h-14 sm:px-3',
                        isActive ? 'text-foreground' : 'text-muted-foreground'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive ? (
                          <motion.span
                            layoutId="bottom-nav-pill"
                            className="absolute inset-0 rounded-xl bg-secondary shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]"
                            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                          />
                        ) : null}
                        <item.icon
                          className="relative z-10 size-5"
                          strokeWidth={isActive ? 2.4 : 2}
                        />
                        <span className="relative z-10">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                ))}

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={minimize}
                  aria-label="Minimize navigation"
                  className="my-auto mr-0.5 shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <ChevronDown className="size-4" />
                </Button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </div>
  )

  if (!mounted) return null
  return createPortal(dock, document.body)
}
