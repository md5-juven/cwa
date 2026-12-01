import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronDown, ClipboardList, LayoutDashboard, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'

const items = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/form', label: 'Form', icon: ClipboardList, end: false },
] as const

const DOCK_KEY = 'cwa-dock-minimized'

const enter = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.18, ease: [0.4, 0, 0.2, 1] as const },
}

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

/**
 * Dock hit-testing rules (iPad Safari):
 * - Never nest pointer-events-none → auto → none → auto. That pattern eats taps
 *   on older WebKit ("tap outside, then it works").
 * - No AnimatePresence exit layers (ghost hit targets after route changes).
 * - Minimized: one pointer-events-none shell, only the FAB is auto.
 * - Expanded: normal pointer events on the bar — no none wrappers.
 * - Framer Motion enter animation only (visual polish, not the tap path).
 */
export function BottomNav({ onOpenChange }: BottomNavProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [minimized, setMinimized] = useState(
    () => location.pathname === '/form' || readMinimized()
  )

  useEffect(() => {
    if (location.pathname === '/form') {
      setMinimized(true)
      writeMinimized(true)
      return
    }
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

  const go = (to: string) => {
    if (location.pathname === to) return
    navigate(to)
  }

  const safePad = {
    paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
  } as const

  if (minimized) {
    return (
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pt-2 sm:px-4"
        style={safePad}
      >
        <motion.button
          type="button"
          aria-label="Open navigation"
          onClick={expand}
          initial={enter.initial}
          animate={enter.animate}
          transition={enter.transition}
          className={cn(
            'pointer-events-auto flex size-14 items-center justify-center rounded-full',
            'border border-border/80 bg-card/95 text-foreground backdrop-blur-xl',
            'shadow-[0_10px_40px_rgb(0_0_0/0.55),0_0_0_1px_rgb(255_255_255/0.06)]',
            'touch-manipulation select-none [-webkit-tap-highlight-color:transparent] cursor-pointer'
          )}
        >
          <Menu className="pointer-events-none size-5" aria-hidden />
        </motion.button>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pt-2 sm:px-4"
      style={safePad}
    >
      <motion.nav
        aria-label="Main"
        initial={enter.initial}
        animate={enter.animate}
        transition={enter.transition}
        className="w-full min-w-0 max-w-lg sm:max-w-xl md:max-w-2xl"
      >
        <div
          className={cn(
            'relative flex w-full min-w-0 items-stretch gap-1 rounded-2xl border border-white/10 bg-card/95 p-1.5 backdrop-blur-xl',
            'shadow-[0_12px_40px_rgb(0_0_0/0.55),0_4px_16px_rgb(0_0_0/0.35),inset_0_1px_0_rgb(255_255_255/0.08)]'
          )}
        >
          {items.map((item) => {
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname === item.to ||
                location.pathname.startsWith(`${item.to}/`)

            return (
              <button
                key={item.to}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => go(item.to)}
                className={cn(
                  'relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-xs font-medium sm:min-h-14 sm:px-3',
                  'touch-manipulation select-none [-webkit-tap-highlight-color:transparent] cursor-pointer',
                  isActive
                    ? 'bg-secondary text-foreground'
                    : 'text-muted-foreground active:bg-secondary/60'
                )}
              >
                <item.icon
                  className="pointer-events-none size-5"
                  strokeWidth={isActive ? 2.4 : 2}
                  aria-hidden
                />
                <span className="pointer-events-none">{item.label}</span>
              </button>
            )
          })}

          <button
            type="button"
            aria-label="Minimize navigation"
            onClick={minimize}
            className={cn(
              'my-auto mr-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground',
              'touch-manipulation select-none [-webkit-tap-highlight-color:transparent] cursor-pointer',
              'active:bg-secondary/60'
            )}
          >
            <ChevronDown className="pointer-events-none size-4" aria-hidden />
          </button>
        </div>
      </motion.nav>
    </div>
  )
}
