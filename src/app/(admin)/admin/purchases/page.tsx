'use client'
import dynamic from 'next/dynamic'
const AdminPurchases = dynamic(() => import('@/views/Admin/AdminPurchases'), {
  ssr: false,
})

export default function AdminPurchasesPage() {
  return <AdminPurchases />
}
