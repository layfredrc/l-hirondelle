import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { hero, staff } from '../../src/data/content'
import { connect, login, useConnection } from '../../src/lib/bookingStore'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input, Label } from './ui/input'

const ERRORS = { password: staff.wrongPassword, busy: staff.busy, offline: staff.offline }

function Login() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    setSending(true)
    const result = await login(password)
    setSending(false)
    if (result !== 'ok') setError(ERRORS[result])
  }
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="grid gap-2">
        <CardTitle>{staff.loginTitle}</CardTitle>
        <p className="text-sm text-muted-foreground">{hero.title}</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="password">{staff.password}</Label>
            <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <p role="alert" className="text-sm text-destructive empty:hidden">{error}</p>
          <Button type="submit" disabled={sending}>{staff.login}</Button>
        </form>
      </CardContent>
    </Card>
  )
}

/** Rien de l'agenda ne s'affiche avant la connexion ; le vrai contrôle est au serveur (api/staff.ts). */
export function StaffGate({ children }: { children: ReactNode }) {
  const connection = useConnection()
  useEffect(() => connect('staff'), [])
  if (connection === 'ready' || connection === 'stale') return children
  return (
    <main className="grid min-h-svh place-items-center p-4">
      {connection === 'login' ? (
        <Login />
      ) : connection === 'loading' ? (
        <p role="status" className="text-muted-foreground">…</p>
      ) : (
        <div role="alert" className="grid justify-items-center gap-4">
          <p>{staff.offline}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>{staff.retry}</Button>
        </div>
      )}
    </main>
  )
}
