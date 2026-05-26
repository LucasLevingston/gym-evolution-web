'use client'
import dynamic from 'next/dynamic'
const RegisterProfessional = dynamic(
  () => import('@/views/Professionals/RegisterProfessional'),
  { ssr: false }
)

export default function RegisterProfessionalPage() {
  return <RegisterProfessional />
}
