'use client'
import dynamic from 'next/dynamic'
const ProfessionalDashboard = dynamic(
  () => import('@/views/Professionals/ProfessionalDashboard'),
  { ssr: false }
)

export default function ProfessionalDashboardPage() {
  return <ProfessionalDashboard />
}
