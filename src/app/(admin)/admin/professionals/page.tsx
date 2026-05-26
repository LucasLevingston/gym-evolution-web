'use client'
import dynamic from 'next/dynamic'
const AdminProfessionals = dynamic(
  () => import('@/views/Admin/AllProfessionals'),
  { ssr: false }
)

export default function AdminProfessionalsPage() {
  return <AdminProfessionals />
}
