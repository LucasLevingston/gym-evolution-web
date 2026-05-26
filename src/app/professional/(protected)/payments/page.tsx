'use client'
import dynamic from 'next/dynamic'
const ProfessionalPayments = dynamic(
  () => import('@/views/Professionals/ProfessionalPayments'),
  { ssr: false }
)

export default function PaymentsPage() {
  return <ProfessionalPayments />
}
