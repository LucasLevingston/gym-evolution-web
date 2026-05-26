'use client'
import dynamic from 'next/dynamic'
const DietPlan = dynamic(() => import('@/views/Diet/DietPlan'), { ssr: false })

export default function DietDetailPage() {
  return <DietPlan />
}
