'use client'
import dynamic from 'next/dynamic'
const SubscriptionStatus = dynamic(
  () => import('@/views/subscription-status'),
  { ssr: false }
)

export default function SubscriptionStatusPage() {
  return <SubscriptionStatus />
}
