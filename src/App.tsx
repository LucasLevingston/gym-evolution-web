'use client'

import { Toaster } from 'sonner'
import { ThemeProvider } from './components/providers/ThemeProvider'

const App: React.FC = () => {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  )
}

export default App
