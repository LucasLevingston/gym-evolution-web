'use client'
import dynamic from 'next/dynamic'
const ListDiets = dynamic(() => import('@/views/Diet/ListDiets'), {
  ssr: false,
})

export default function ListDietsPage() {
  return <ListDiets />
}
