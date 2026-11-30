import { Moon, Sun } from 'lucide-react'
import { AccountMenu } from '@/components/AccountMenu'
import { CwaLogo } from '@/components/CwaLogo'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/context/ThemeContext'

export function AppHeader() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-40 w-full min-w-0 border-b bg-background/80 backdrop-blur-md safe-top">
      <div className="relative mx-auto flex h-14 w-full min-w-0 max-w-lg items-center px-4 sm:h-16 sm:max-w-xl md:max-w-2xl">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <CwaLogo size={28} className="pointer-events-auto" />
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun /> : <Moon />}
          </Button>
          <AccountMenu />
        </div>
      </div>
    </header>
  )
}
