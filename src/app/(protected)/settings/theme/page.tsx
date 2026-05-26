'use client'
import dynamic from 'next/dynamic'
const ThemeSettings = dynamic(() => import('@/views/Settings/ThemeSettings'), {
  ssr: false,
})

export default function ThemeSettingsPage() {
  return <ThemeSettings />
}
