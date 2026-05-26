'use client'
import dynamic from 'next/dynamic'
const CreatePlan = dynamic(
  () => import('@/views/Professionals/Plan/CreatePlan'),
  { ssr: false }
)

export default function CreatePlanPage() {
  return <CreatePlan />
}
