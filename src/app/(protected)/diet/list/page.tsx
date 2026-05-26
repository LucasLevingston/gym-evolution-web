'use client'
import dynamic from 'next/dynamic'
const ListDiets = dynamic(
  () => import('@/views/Diet/ListDiets').then(m => ({ default: m.ListDiets })),
  { ssr: false }
)

export default function ListDietsPage() {
  return <ListDiets />
}
