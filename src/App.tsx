import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { router } from './Routes'
import { ThemeProvider } from './components/providers/ThemeProvider'

const App: React.FC = () => {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <RouterProvider router={router} />

      <Toaster richColors position="top-right" />
    </ThemeProvider>
  )
}

export default App
