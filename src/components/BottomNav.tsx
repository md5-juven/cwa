import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronDown, ClipboardList, LayoutDashboard, Menu } from 'lucide-react'
import { useTap } from '@/hooks/useTap'
import { cn } from '@/lib/utils'

const items = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/form', label: 'Form', icon: ClipboardList, end: false },
] as const

const DOCK_KEY = 'cwa-dock-minimized'

const enter = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] as const },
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

const shellStyle = {
  // Keep dock above Safari/iPad bottom chrome that steals the first tap
  paddingBottom: 'max(1.75rem, calc(env(safe-area-inset-bottom, 0px) + 1rem))',
} as const

function DockFab({ onExpand }: { onExpand: () => void }) {
  const tap = useTap(onExpand)
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex justify-center px-3 pt-2"
      style={shellStyle}
    >
      <motion.button
        type="button"
        aria-label="Open navigation"
        initial={enter.initial}
        animate={enter.animate}
        transition={enter.transition}
        {...tap}
        className={cn(
          'pointer-events-auto flex size-14 items-center justify-center rounded-full',
          'border border-border/80 bg-card text-foreground',
          'shadow-[0_10px_40px_rgb(0_0_0/0.55),0_0_0_1px_rgb(255_255_255/0.06)]',
          'touch-manipulation select-none [-webkit-tap-highlight-color:transparent]'
        )}
      >
        <Menu className="pointer-events-none size-5" aria-hidden />
      </motion.button>
    </div>
  )
}

function DockLink({
  to,
  label,
  icon: Icon,
  isActive,
}: {
  to: string
  label: string
  icon: (typeof items)[number]['icon']
  isActive: boolean
}) {
  const navigate = useNavigate()
  const tap = useTap(() => {
    navigate(to)
  })

  return (
    <button
      type="button"
      aria-current={isActive ? 'page' : undefined}
      {...tap}
      className={cn(
        'relative z-10 flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-xs font-medium sm:min-h-14 sm:px-3',
        'touch-manipulation select-none [-webkit-tap-highlight-color:transparent]',
        isActive ? 'text-foreground' : 'text-muted-foreground active:bg-secondary/60'
      )}
    >
      {isActive ? (
        <motion.span
          layoutId="bottom-nav-pill"
          className="pointer-events-none absolute inset-0 rounded-xl bg-secondary shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]"
          transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
        />
      ) : null}
      <Icon
        className="pointer-events-none relative z-10 size-5"
        strokeWidth={isActive ? 2.4 : 2}
        aria-hidden
      />
      <span className="pointer-events-none relative z-10">{label}</span>
    </button>
  )
}

function DockBar({ onMinimize }: { onMinimize: () => void }) {
  const location = useLocation()
  const minimizeTap = useTap(onMinimize)

  return (
    /*
      Outer fixed strip stays pointer-events-none (iPad hit-testing).
      No AnimatePresence exit layers — those left ghost tap targets.
      Enter motion only on the interactive nav.
    */
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex justify-center px-3 pt-2"
      style={shellStyle}
    >
      <motion.nav
        aria-label="Main"
        initial={enter.initial}
        animate={enter.animate}
        transition={enter.transition}
        className="pointer-events-auto w-full min-w-0 max-w-lg sm:max-w-xl md:max-w-2xl"
      >
        <div
          className={cn(
            'relative flex w-full min-w-0 items-stretch gap-1 rounded-2xl border border-white/10 bg-card p-1.5',
            'shadow-[0_12px_40px_rgb(0_0_0/0.55),0_4px_16px_rgb(0_0_0/0.35),inset_0_1px_0_rgb(255_255_255/0.08)]'
          )}
        >
          {items.map((item) => {
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname === item.to ||
                location.pathname.startsWith(`${item.to}/`)

            return (
              <DockLink
                key={item.to}
                to={item.to}
                label={item.label}
                icon={item.icon}
                isActive={isActive}
              />
            )
          })}

          <button
            type="button"
            aria-label="Minimize navigation"
            {...minimizeTap}
            className={cn(
              'relative z-10 my-auto mr-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground',
              'touch-manipulation select-none [-webkit-tap-highlight-color:transparent]',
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

export function BottomNav({ onOpenChange }: BottomNavProps) {
  const location = useLocation()
  const [minimized, setMinimized] = useState(
    () => location.pathname === '/form' || readMinimized()
  )
  const [portalEl] = useState(() =>
    typeof document !== 'undefined' ? document.body : null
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

  if (!portalEl) return null

  const dock = minimized ? (
    <DockFab
      onExpand={() => {
        setMinimized(false)
        writeMinimized(false)
      }}
    />
  ) : (
    <DockBar
      onMinimize={() => {
        setMinimized(true)
        writeMinimized(true)
      }}
    />
  )

  return createPortal(dock, portalEl)
}
