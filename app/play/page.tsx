import { stations } from '@/lib/play/cases'
import { Drawer } from '@/components/play/drawer'
export const dynamic = 'force-dynamic'
export default async function Play() {
  return <Drawer games={await stations()} />
}
