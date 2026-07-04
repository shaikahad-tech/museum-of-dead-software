'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { assignAccessionNumber } from '@/lib/accession'
import {
  createAdminSession,
  destroyAdminSession,
  isAdmin,
  verifyPassword,
} from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { exhibits, reports } from '@/lib/db/schema'

async function requireAdmin() {
  if (!(await isAdmin())) throw new Error('Unauthorized')
}

export async function loginAdmin(
  _prev: { error: string } | null,
  formData: FormData,
): Promise<{ error: string } | null> {
  const password = String(formData.get('password') ?? '')
  if (!verifyPassword(password)) {
    return { error: 'Incorrect password. The registrar has been notified (not really).' }
  }
  await createAdminSession()
  redirect('/admin')
}

export async function logoutAdmin() {
  await destroyAdminSession()
  redirect('/admin/login')
}

export async function publishExhibit(exhibitId: string) {
  await requireAdmin()
  await db
    .update(exhibits)
    .set({ status: 'published' })
    .where(eq(exhibits.id, exhibitId))
  await assignAccessionNumber(exhibitId)
  revalidatePath('/admin')
  revalidatePath('/gallery')
  revalidatePath('/')
}

export async function rejectExhibit(exhibitId: string) {
  await requireAdmin()
  await db.update(exhibits).set({ status: 'rejected' }).where(eq(exhibits.id, exhibitId))
  revalidatePath('/admin')
  revalidatePath('/gallery')
}

export async function flagExhibit(exhibitId: string) {
  await requireAdmin()
  await db.update(exhibits).set({ status: 'flagged' }).where(eq(exhibits.id, exhibitId))
  revalidatePath('/admin')
  revalidatePath('/gallery')
}

export async function resolveReport(reportId: string, action: 'resolved' | 'dismissed') {
  await requireAdmin()
  await db.update(reports).set({ status: action }).where(eq(reports.id, reportId))
  revalidatePath('/admin')
}
