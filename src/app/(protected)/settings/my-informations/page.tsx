'use client'
import dynamic from 'next/dynamic'
const MyInformationsSettings = dynamic(
  () => import('@/views/Settings/MyInformations'),
  { ssr: false }
)

export default function MyInformationsPage() {
  return <MyInformationsSettings />
}
