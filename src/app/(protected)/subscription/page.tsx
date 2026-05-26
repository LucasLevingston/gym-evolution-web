'use client'
import dynamic from 'next/dynamic'
const SubscriptionPlans = dynamic(
  () =>
    import('@/views/subscription-plans').then(m => ({
      default: m.SubscriptionPlans,
    })),
  { ssr: false }
)

export default function SubscriptionPage() {
  return <SubscriptionPlans />
}
