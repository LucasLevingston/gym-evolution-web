'use client'
import dynamic from 'next/dynamic'
const PasswordRecovery = dynamic(
  () => import('@/views/Authentication/PasswordRecovery'),
  { ssr: false }
)

export default function PasswordRecoveryPage() {
  return <PasswordRecovery />
}
