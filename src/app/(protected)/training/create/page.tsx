'use client'
import dynamic from 'next/dynamic'
const CreateTraining = dynamic(
  () => import('@/views/Training/CreateTraining'),
  { ssr: false }
)

export default function CreateTrainingPage() {
  return <CreateTraining />
}
