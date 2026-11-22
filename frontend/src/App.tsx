import { RouterProvider } from '@tanstack/react-router'
import { router } from './routes/-router'
import { useAuthStore } from "./store/auth.store"
import { initializeAuth } from "./services/auth.service"
import { socket } from "./socket/socket"
import { useEffect } from 'react'

function App() {
  const { isAuthenticated, isInitialized } = useAuthStore()

  useEffect(() => {
    initializeAuth()
  }, [])

  // Re-evaluate router matches & beforeLoad guards whenever auth state changes
  useEffect(() => {
    if (isInitialized) {
      router.invalidate()
    }
  }, [isAuthenticated, isInitialized])

  // Cleanly disconnect socket whenever user is not authenticated
  useEffect(() => {
    if (!isAuthenticated && socket.connected) {
      socket.disconnect()
    }
  }, [isAuthenticated])

  if (!isInitialized) {
    return (
      <div className="app-loading-container">
        <div className="app-loading-spinner" />
        <p className="app-loading-text">Loading PollFlow...</p>
      </div>
    )
  }

  return (
    <RouterProvider router={router} context={{ isAuthenticated, isInitialized }} />
  )
}

export default App
