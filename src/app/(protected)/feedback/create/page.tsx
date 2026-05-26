'use client'
import dynamic from 'next/dynamic'
const CreateFeedback = dynamic(
  () => import('@/views/Feedback/create-feedback'),
  { ssr: false }
)

export default function CreateFeedbackPage() {
  return <CreateFeedback />
}
