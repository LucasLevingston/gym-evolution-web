'use client'

import { AdminLayout } from '@/components/admin/admin-layout'
import { useUserStore } from '@/store/user-store'
import { redirect } from 'next/navigation'

export default function AdminRouteLayout({
  children,
}: { children: React.ReactNode }) {
  const { user } = useUserStore()
  if (!user || user.role !== 'ADMIN') redirect('/')
  return <AdminLayout>{children}</AdminLayout>
}
