'use client'

import { ContainerRoot } from '@/components/Container'
import { useUserStore } from '@/store/user-store'
import { redirect } from 'next/navigation'

export default function ProtectedLayout({
  children,
}: { children: React.ReactNode }) {
  const { user } = useUserStore()
  if (!user) redirect('/login')
  return <ContainerRoot>{children}</ContainerRoot>
}
