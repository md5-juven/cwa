import { Moon, Sun } from 'lucide-react'
import { AccountMenu } from '@/components/AccountMenu'
import { CwaLogo } from '@/components/CwaLogo'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/context/ThemeContext'

export function AppHeader() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-40 w-full min-w-0 border-b bg-background/80 backdrop-blur-md safe-top">
      {/*
        3-column grid avoids an absolute inset-0 logo layer that can steal
        taps from theme/account on older iPad Safari.
      */}
      <div className="mx-auto grid h-14 w-full min-w-0 max-w-lg grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-16 sm:max-w-xl md:max-w-2xl">
        <div aria-hidden className="min-w-0" />
        <CwaLogo size={28} />
        <div className="flex min-w-0 items-center justify-end gap-0.5 sm:gap-1">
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
