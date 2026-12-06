import { create } from 'zustand'
import type { AuthContext } from '../types/auth.types'
import { socket } from '../socket/socket'

export const useAuthStore = create<AuthContext>()((set) => ({
    user: null,
    isAuthenticated: false,
    isInitialized: false,

    login: (user) => set({
        user,
        isAuthenticated: true,
        isInitialized: true,
    }),
    logout: () => {
        if (socket.connected) {
            socket.disconnect()
        }
        set({
            user: null,
            isAuthenticated: false,
            isInitialized: true,
        })
    },
    setInitialized: (isInitialized) => set({ isInitialized }),
}))
