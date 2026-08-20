import { ToastProvider } from '@/components/Toast'
import { Workspace } from '@/pages/Workspace'

export default function App() {
  return (
    <ToastProvider>
      <Workspace />
    </ToastProvider>
  )
}
