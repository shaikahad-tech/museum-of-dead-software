'use client'

import { useActionState } from 'react'
import { loginAdmin } from '@/app/actions/admin'

export function AdminLoginForm() {
  const [state, action, pending] = useActionState(loginAdmin, null)

  return (
    <form action={action} className="flex flex-col gap-4 border border-border bg-card p-6">
      <label className="flex flex-col gap-1.5 text-xs">
        <span className="tracking-widest text-muted-foreground uppercase">Password</span>
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          className="border border-input bg-background px-3 py-2 text-sm text-foreground"
        />
      </label>
      {state?.error && <p className="text-xs text-destructive">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="border border-primary bg-primary px-4 py-2.5 text-xs tracking-widest text-primary-foreground uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? 'Verifying…' : 'Enter'}
      </button>
    </form>
  )
}
