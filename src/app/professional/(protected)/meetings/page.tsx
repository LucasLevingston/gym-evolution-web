'use client'
import dynamic from 'next/dynamic'
const Meetings = dynamic(() => import('@/views/Meetings/Meetings'), {
  ssr: false,
})

export default function ProfessionalMeetingsPage() {
  return <Meetings />
}
