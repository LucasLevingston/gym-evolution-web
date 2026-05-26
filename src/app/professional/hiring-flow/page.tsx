'use client'
import dynamic from 'next/dynamic'
const HiringFlow = dynamic(() => import('@/views/HiringFlow'), { ssr: false })

export default function HiringFlowPage() {
  return <HiringFlow />
}
