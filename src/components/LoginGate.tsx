import { useEffect, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CwaLogo } from '@/components/CwaLogo'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { LOCAL_USER, isSheetConfigured } from '@/config/localAuth'
import { useAuth } from '@/context/AuthContext'

export function LoginGate() {
  const { login } = useAuth()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Dev-only: /?autologin=1 for Simulator tap debugging
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const params = new URLSearchParams(window.location.search)
    if (params.get('autologin') !== '1') return
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setName(LOCAL_USER.name)
      setPassword(LOCAL_USER.password)
      const result = await login(LOCAL_USER.name, LOCAL_USER.password)
      if (cancelled) return
      if (!result.ok) {
        setError(result.error || 'Auto login failed')
        setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [login])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (loading) return
    setError('')
    if (!name.trim()) {
      setError('Enter your name')
      return
    }
    if (!password) {
      setError('Enter your password')
      return
    }
    setLoading(true)
    const result = await login(name, password)
    if (!result.ok) {
      setError(result.error || 'Login failed')
      setLoading(false)
      return
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10 safe-top safe-bottom">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-sm"
      >
        <div className="mb-10 flex justify-center">
          <CwaLogo size={56} />
        </div>

        <Card className="border-border/80 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl tracking-tight">Welcome back</CardTitle>
            <CardDescription>
              Sign in with the username and password from your admin.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} noValidate>
              <FieldGroup>
                <Field data-invalid={error.toLowerCase().includes('name') || undefined}>
                  <FieldLabel htmlFor="login-name">Username</FieldLabel>
                  <Input
                    id="login-name"
                    autoComplete="username"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      setError('')
                    }}
                    disabled={loading}
                    placeholder="Your username"
                  />
                </Field>
                <Field data-invalid={error.toLowerCase().includes('password') || undefined}>
                  <FieldLabel htmlFor="login-password">Password</FieldLabel>
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setError('')
                    }}
                    disabled={loading}
                    placeholder="Password"
                  />
                </Field>
                {error ? <FieldError>{error}</FieldError> : null}

                <Button type="submit" className="mt-1 w-full" size="lg" disabled={loading}>
                  {loading ? <Spinner /> : null}
                  {loading ? 'Signing in' : 'Sign in'}
                  {!loading ? <ArrowRight data-icon="inline-end" /> : null}
                </Button>

                {!isSheetConfigured() ? (
                  <p className="text-center text-xs text-muted-foreground">
                    Local login:{' '}
                    <span className="font-medium text-foreground">{LOCAL_USER.name}</span>
                    {' / '}
                    <span className="font-medium text-foreground">{LOCAL_USER.password}</span>
                  </p>
                ) : null}
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
