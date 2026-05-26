'use client'
import dynamic from 'next/dynamic'
const PurchaseCancel = dynamic(
  () => import('@/views/Purchase/PurchaseCancel'),
  { ssr: false }
)

export default function PurchaseCancelPage() {
  return <PurchaseCancel />
}
