'use client'
import dynamic from 'next/dynamic'
const ClientDetails = dynamic(
  () => import('@/views/Professionals/Client/ClientDetails'),
  { ssr: false }
)

export default function ClientDetailsPage() {
  return <ClientDetails />
}
