import { useState } from 'react'
import { PawPrint } from 'lucide-react'
import { Link, useLocation, Navigate } from 'react-router'
import { getDemoLogin } from '../../api/auth.js'
import PageHeader from '../../components/layout/PageHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import Input from '../../components/ui/Input.jsx'
import { useAsync } from '../../hooks/useAsync.js'
import { useAuth } from '../../hooks/useAuth.js'

export default function LoginPage() {
  const { user, login, loginAsDemo } = useAuth()
  const location = useLocation()
  const { data } = useAsync(getDemoLogin, [])
  const [email, setEmail] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [demoError, setDemoError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  // RequireAuth zapisał tu stronę, na którą użytkownik próbował wejść przed zalogowaniem.
  const from = location.state?.from
  if (user) return <Navigate to={from ? from.pathname + from.search : '/panel'} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await login(email, pin)
    } catch (loginError) {
      setError(loginError.message)
      setIsSubmitting(false)
    }
  }

  async function handleDemoLogin() {
    setDemoError('')
    setIsLoggingIn(true)
    try {
      await loginAsDemo()
    } catch (loginError) {
      setDemoError(loginError.message)
      setIsLoggingIn(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <PageHeader title="Logowanie" description="Wpisz adres e-mail i swój 6-cyfrowy PIN." />
      <Card as="form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Adres e-mail"
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="PIN"
          type="password"
          name="pin"
          inputMode="numeric"
          autoComplete="current-password"
          maxLength={6}
          value={pin}
          onChange={(event) => setPin(event.target.value)}
          error={error}
          hint="Nie pamiętasz PIN-u? Skontaktuj się z administratorem."
        />
        <Button type="submit" size="lg" fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Loguję…' : 'Zaloguj się'}
        </Button>
        {data?.enabled && (
          <div className="space-y-2">
            <Button
              type="button"
              variant="ghost"
              icon={PawPrint}
              fullWidth
              onClick={handleDemoLogin}
              disabled={isLoggingIn}
            >
              {isLoggingIn ? 'Loguję…' : 'Wejdź na konto demo'}
            </Button>
            {demoError && (
              <p role="alert" className="text-center text-sm font-medium text-alert">
                {demoError}
              </p>
            )}
          </div>
        )}
        <p className="text-center text-sm text-ink-muted">
          Nie masz konta?{' '}
          <Link
            to="/rejestracja"
            state={location.state}
            className="font-semibold text-pine underline-offset-4 hover:underline"
          >
            Załóż je
          </Link>
        </p>
      </Card>
    </div>
  )
}
