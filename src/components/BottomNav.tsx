import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { ChevronDown, ClipboardList, LayoutDashboard, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'

const items = [
  { to: '/', hash: '#/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/form', hash: '#/form', label: 'Form', icon: ClipboardList, end: false },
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

/**
 * iPad-safe dock:
 * - Portaled to document.body so overflow/transform ancestors cannot break fixed hit-testing
 * - No Framer Motion (transforms skew touch targets on iOS)
 * - No backdrop-filter (known to create dead touch layers on iOS)
 * - Native <a href="#/..."> for route changes (most reliable first-tap on Safari)
 */
export function BottomNav({ onOpenChange }: BottomNavProps) {
  const location = useLocation()
  const [minimized, setMinimized] = useState(
    () => location.pathname === '/form' || readMinimized()
  )
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null)

  useEffect(() => {
    setPortalEl(document.body)
  }, [])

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

  if (!portalEl) return null

  const dock = minimized ? (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex justify-center px-3 pt-2"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))' }}
    >
      <button
        type="button"
        aria-label="Open navigation"
        onClick={expand}
        className={cn(
          'pointer-events-auto flex size-14 items-center justify-center rounded-full',
          'border border-border/80 bg-card text-foreground',
          'shadow-[0_10px_40px_rgb(0_0_0/0.55),0_0_0_1px_rgb(255_255_255/0.06)]',
          'touch-manipulation select-none [-webkit-tap-highlight-color:transparent]'
        )}
      >
        <Menu className="pointer-events-none size-5" aria-hidden />
      </button>
    </div>
  ) : (
    <div
      className="fixed inset-x-0 bottom-0 z-[100] flex justify-center px-3 pt-2"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))' }}
    >
      <nav
        aria-label="Main"
        className="w-full min-w-0 max-w-lg sm:max-w-xl md:max-w-2xl"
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
              <a
                key={item.to}
                href={item.hash}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-xs font-medium no-underline sm:min-h-14 sm:px-3',
                  'touch-manipulation select-none [-webkit-tap-highlight-color:transparent]',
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
              </a>
            )
          })}

          <button
            type="button"
            aria-label="Minimize navigation"
            onClick={minimize}
            className={cn(
              'my-auto mr-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground',
              'touch-manipulation select-none [-webkit-tap-highlight-color:transparent]',
              'active:bg-secondary/60'
            )}
          >
            <ChevronDown className="pointer-events-none size-4" aria-hidden />
          </button>
        </div>
      </nav>
    </div>
  )

  return createPortal(dock, portalEl)
}
