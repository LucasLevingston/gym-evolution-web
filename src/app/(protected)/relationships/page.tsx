'use client'
import dynamic from 'next/dynamic'
const RelationshipManagement = dynamic(
  () => import('@/views/Professionals/RelationshipManagement'),
  { ssr: false }
)

export default function RelationshipsPage() {
  return <RelationshipManagement />
}
