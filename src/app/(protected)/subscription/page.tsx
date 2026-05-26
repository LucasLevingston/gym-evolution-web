'use client'
import dynamic from 'next/dynamic'
const SubscriptionPlans = dynamic(() => import('@/views/subscription-plans'), {
  ssr: false,
})

export default function SubscriptionPage() {
  return <SubscriptionPlans />
}
