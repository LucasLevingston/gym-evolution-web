'use client'
import { ProfessionalSidebar } from './professional-sidebar'

export function ProfessionalLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <ProfessionalSidebar />
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  )
}
