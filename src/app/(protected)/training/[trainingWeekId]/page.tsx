'use client'
import dynamic from 'next/dynamic'
const TrainingWeekPlan = dynamic(
  () => import('@/views/Training/TrainingWeekPlan'),
  { ssr: false }
)

export default function TrainingWeekPage() {
  return <TrainingWeekPlan />
}
