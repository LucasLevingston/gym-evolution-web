'use client'

import { ProfessionalLayout } from '@/components/professional/professional-layout'
import { useUserStore } from '@/store/user-store'
import { redirect } from 'next/navigation'

export default function ProfessionalRouteLayout({
  children,
}: { children: React.ReactNode }) {
  const { user } = useUserStore()
  if (!user) redirect('/login')
  if (user.role !== 'NUTRITIONIST' && user.role !== 'TRAINER') {
    redirect('/professional/register')
  }
  return <ProfessionalLayout>{children}</ProfessionalLayout>
}
