'use client'
import dynamic from 'next/dynamic'
const ProfessionalPlans = dynamic(
  () => import('@/views/Professionals/Plan/ProfessionalPlans'),
  { ssr: false }
)

export default function ProfessionalPlansViewPage() {
  return <ProfessionalPlans />
}
