'use client'
import dynamic from 'next/dynamic'
const ProfessionalsList = dynamic(
  () => import('@/views/Professionals/ProfessionalsList'),
  { ssr: false }
)

export default function ProfessionalsListPage() {
  return <ProfessionalsList />
}
