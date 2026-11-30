import { useState } from 'react'
import { LogOut, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/context/AuthContext'

export function AccountMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = () => {
    setLoggingOut(true)
    logout()
    setLoggingOut(false)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Account">
          <User />
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-5 sm:max-w-sm">
        <DialogHeader className="sm:text-left">
          <div className="mb-1 flex size-11 items-center justify-center rounded-full bg-muted">
            <User className="size-5 text-muted-foreground" />
          </div>
          <DialogTitle className="font-display">Account</DialogTitle>
          <DialogDescription>
            Signed in as <span className="font-medium text-foreground">{user}</span>
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="sm:justify-stretch">
          <Button
            variant="destructive"
            className="w-full"
            disabled={loggingOut}
            onClick={handleLogout}
          >
            {loggingOut ? <Spinner /> : <LogOut />}
            Log out
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
