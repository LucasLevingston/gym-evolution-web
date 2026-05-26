'use client'
import dynamic from 'next/dynamic'
const ScheduleMeeting = dynamic(
  () => import('@/views/Meetings/ScheduleMeeting'),
  { ssr: false }
)

export default function ScheduleMeetingPage() {
  return <ScheduleMeeting />
}
