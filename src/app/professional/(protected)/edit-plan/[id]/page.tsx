'use client'
import dynamic from 'next/dynamic'
const EditPlan = dynamic(() => import('@/views/Professionals/Plan/EditPlan'), {
  ssr: false,
})

export default function EditPlanPage() {
  return <EditPlan />
}
