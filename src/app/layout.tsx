import { NotificationProvider } from '@/components/notifications/NotificationProvider'
import { QueryProvider } from '@/components/providers/QueryProvider'
import { StoreHydration } from '@/components/providers/StoreHydration'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import '@/index.css'

export const metadata: Metadata = {
  title: {
    template: '%s | GymEvolution',
    default: 'GymEvolution',
  },
}

export default function RootLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <QueryProvider>
          <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
            <StoreHydration />
            <NotificationProvider>{children}</NotificationProvider>
            <Toaster richColors position="top-right" />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
