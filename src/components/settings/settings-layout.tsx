'use client'
import { Card } from '@/components/ui/card'
import { ContainerContent, ContainerHeader, ContainerTitle } from '../Container'
import SettingsSidebar from './settings-sidebar'

export default function SettingsLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <>
      <ContainerHeader>
        <ContainerTitle>Settings</ContainerTitle>
      </ContainerHeader>
      <ContainerContent>
        <Card className="flex">
          <aside className="w-64 border-r">
            <SettingsSidebar />
          </aside>
          <main className="flex-1 p-6">{children}</main>
        </Card>
      </ContainerContent>
    </>
  )
}
