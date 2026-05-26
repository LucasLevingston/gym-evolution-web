'use client'
import dynamic from 'next/dynamic'
const PurchaseSuccess = dynamic(
  () => import('@/views/Purchase/PurchaseSuccess'),
  { ssr: false }
)

export default function PurchaseSuccessPage() {
  return <PurchaseSuccess />
}
