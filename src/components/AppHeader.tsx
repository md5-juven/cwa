import { Moon, Sun } from 'lucide-react'
import { AccountMenu } from '@/components/AccountMenu'
import { CwaLogo } from '@/components/CwaLogo'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/context/ThemeContext'

export function AppHeader() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md safe-top">
      <div className="mx-auto flex h-16 max-w-lg items-center gap-3 px-4">
        <CwaLogo size={30} />
        <div className="ml-auto flex items-center gap-1">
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
