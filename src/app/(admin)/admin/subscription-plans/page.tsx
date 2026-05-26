'use client'
import dynamic from 'next/dynamic'
const SubscriptionPlanManagement = dynamic(
  () => import('@/views/Admin/SubscriptionPlanManagement'),
  { ssr: false }
)

export default function AdminSubscriptionPlansPage() {
  return <SubscriptionPlanManagement />
}
