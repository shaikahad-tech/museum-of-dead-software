import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AdminLoginForm } from '@/components/admin-login-form'
import { isAdmin } from '@/lib/admin-auth'

export const metadata: Metadata = {
  title: 'Curatorial Access — Museum of Dead Software',
}

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect('/admin')
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-24">
      <header className="flex flex-col gap-2 text-center">
        <p className="text-xs tracking-[0.25em] text-primary uppercase">Staff Entrance</p>
        <h1 className="font-serif text-3xl text-foreground">Curatorial Access</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          This door is for museum staff only. Visitors are kindly directed back to the{' '}
          galleries.
        </p>
      </header>
      <AdminLoginForm />
    </main>
  )
}
