import { Outlet } from '@tanstack/react-router'
import { useAuthStore } from '../store/auth.store'

export default function AuthenticatedLayout() {
  const { isAuthenticated, isInitialized } = useAuthStore()

  if (!isInitialized || !isAuthenticated) {
    return (
      <div className="app-loading-container">
        <div className="app-loading-spinner" />
        <p className="app-loading-text">Loading Askello...</p>
      </div>
    )
  }

  return <Outlet />
}
