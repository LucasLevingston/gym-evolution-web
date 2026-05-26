'use client'
import dynamic from 'next/dynamic'
const ProfessionalTasks = dynamic(
  () => import('@/views/Professionals/ProfessionalTasks'),
  { ssr: false }
)

export default function TasksPage() {
  return <ProfessionalTasks />
}
