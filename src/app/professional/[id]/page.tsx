'use client'
import dynamic from 'next/dynamic'
const ProfessionalDetail = dynamic(
  () => import('@/views/Professionals/ProfessionalDetail'),
  { ssr: false }
)

export default function ProfessionalDetailPage() {
  return <ProfessionalDetail />
}
