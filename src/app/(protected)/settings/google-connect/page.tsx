'use client'
import dynamic from 'next/dynamic'
const ConnectGooglePage = dynamic(
  () => import('@/views/Settings/ConnectGoogle'),
  { ssr: false }
)

export default function GoogleConnectPage() {
  return <ConnectGooglePage />
}
