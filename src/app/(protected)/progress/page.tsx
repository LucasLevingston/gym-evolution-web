'use client'
import dynamic from 'next/dynamic'
const Progress = dynamic(() => import('@/views/Progress'), { ssr: false })

export default function ProgressPage() {
  return <Progress />
}
