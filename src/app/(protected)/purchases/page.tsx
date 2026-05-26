'use client'
import dynamic from 'next/dynamic'
const Purchases = dynamic(() => import('@/views/Purchase/Purchases'), {
  ssr: false,
})

export default function PurchasesPage() {
  return <Purchases />
}
