'use client'
import dynamic from 'next/dynamic'
const ProfessionalMetrics = dynamic(
  () => import('@/views/Professionals/ProfessionalMetrics'),
  { ssr: false }
)

export default function MetricsPage() {
  return <ProfessionalMetrics />
}
