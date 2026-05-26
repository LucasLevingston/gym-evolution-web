'use client'
import dynamic from 'next/dynamic'
const ClientManagement = dynamic(
  () => import('@/views/Professionals/ClientManagement'),
  { ssr: false }
)

export default function ClientsPage() {
  return <ClientManagement />
}
