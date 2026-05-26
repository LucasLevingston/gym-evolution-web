'use client'
import dynamic from 'next/dynamic'
const ProfessionalSettings = dynamic(
  () => import('@/views/Professionals/professionalSettings'),
  { ssr: false }
)

export default function ProfessionalSettingsPage() {
  return <ProfessionalSettings />
}
