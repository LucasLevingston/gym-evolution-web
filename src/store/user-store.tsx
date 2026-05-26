'use client'

import type { UserType } from '@/types/userType'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface UserStoreProps {
  user: UserType | null
  token: string | null
  setUser: (user: UserType) => void
  updateUser: (updatedUser: Partial<UserType>) => void
  clearUser: () => void
  getUser: () => UserType | null
  setToken: (token: string) => void
}

export const useUserStore = create<UserStoreProps>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setUser: user => set({ user }),
      updateUser: updatedUser =>
        set(state => ({
          user: state.user ? { ...state.user, ...updatedUser } : null,
        })),
      clearUser: () => set({ user: null, token: null }),
      getUser: () => get().user,
      setToken: token => set({ token }),
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : ({} as Storage)
      ),
      skipHydration: true,
    }
  )
)
