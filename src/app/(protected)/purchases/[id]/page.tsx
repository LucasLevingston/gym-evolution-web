'use client'
import dynamic from 'next/dynamic'
const PurchaseDetails = dynamic(
  () => import('@/views/Purchase/PurchaseDetails'),
  { ssr: false }
)

export default function PurchaseDetailsPage() {
  return <PurchaseDetails />
}
