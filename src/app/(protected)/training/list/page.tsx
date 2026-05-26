'use client'
import dynamic from 'next/dynamic'
const ListTrainings = dynamic(
  () =>
    import('@/views/Training/ListTrainings').then(m => ({
      default: m.ListTrainings,
    })),
  { ssr: false }
)

export default function ListTrainingsPage() {
  return <ListTrainings />
}
