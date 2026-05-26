'use client'
import dynamic from 'next/dynamic'
const CreateDiet = dynamic(() => import('@/views/Diet/CreateDiet'), {
  ssr: false,
})

export default function CreateDietPage() {
  return <CreateDiet />
}
