import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import api from '@/lib/api'
import { useUserStore } from '@/store/user-store'
import type { UserType } from '@/types/userType'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const userKeys = {
  all: ['users'] as const,
  detail: (id: string) => [...userKeys.all, id] as const,
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useUserQuery(id: string) {
  const { setUser, user } = useUserStore()

  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get<UserType>(`/users/${id}`)
      if (!data) throw new Error('No data received from server')
      if (data.id === user?.id) setUser(data)
      return data
    },
    enabled: !!id,
  })
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useUpdateUser() {
  const queryClient = useQueryClient()
  const { updateUser: updateUserStore } = useUserStore()

  return useMutation<UserType, Error, Partial<UserType>>({
    mutationFn: async updatedUser => {
      if (
        updatedUser.profilePictureFile &&
        updatedUser.useGooglePicture === undefined
      ) {
        const formData = new FormData()
        for (const [key, value] of Object.entries(updatedUser)) {
          if (key === 'id' || key === 'profilePictureFile') continue
          if (
            value !== null &&
            typeof value === 'object' &&
            !(value instanceof File)
          ) {
            formData.append(key, JSON.stringify(value))
          } else if (value !== undefined) {
            formData.append(key, value as string | Blob)
          }
        }
        if (updatedUser.profilePictureFile instanceof File) {
          formData.append('profilePictureFile', updatedUser.profilePictureFile)
        }
        const { data } = await api.put<UserType>(
          `/users/${updatedUser.id}`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        )
        return data
      }

      const { data } = await api.put<UserType>(
        `/users/${updatedUser.id}`,
        updatedUser
      )
      return data
    },
    onSuccess: (data, variables) => {
      updateUserStore(data)
      if (variables.id) {
        queryClient.invalidateQueries({
          queryKey: userKeys.detail(variables.id),
        })
      }
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao atualizar usuário'
      throw new Error(message)
    },
  })
}

// ---------------------------------------------------------------------------
// Plain hook that mirrors the old useUser API for auth/session operations
// (login, logout, register, password recovery — imperative, not cached queries)
// ---------------------------------------------------------------------------
export const useUser = () => {
  const {
    setUser,
    user,
    clearUser,
    updateUser: updateUserStore,
    token,
    setToken,
  } = useUserStore()

  const validateToken = async (): Promise<boolean> => {
    try {
      if (!token) return false
      await api.post('/auth/validate-token', { token })
      return true
    } catch (error: unknown) {
      const msg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message
      if (msg === 'Invalid token') {
        logout()
        return false
      }
      console.error('Token validation error:', error)
      return false
    }
  }

  const loginWithGoogle = async () => {
    try {
      const { data } = await api.get('/auth/google')
      if (!data.authUrl) {
        throw new Error(data.error || 'Failed to start Google authentication')
      }
      window.location.href = data.authUrl
    } catch (error) {
      console.error('Error starting Google authentication:', error)
    }
  }

  const getUser = async (id?: string): Promise<UserType> => {
    const { data } = await api.get<UserType>(`/users/${id ?? user?.id}`)
    if (!data) throw new Error('No data received from server')
    if (data.id === user?.id) setUser(data)
    return data
  }

  const login = async (loginData: {
    email: string
    password: string
  }): Promise<UserType> => {
    try {
      const { data } = await api.post('/auth/login', loginData)
      if (!data) throw new Error('Error on request to login')
      setUser(data.user)
      setToken(data.token)
      return data.user
    } catch (error: unknown) {
      throw new Error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'Login failed'
      )
    }
  }

  const createUser = async (newUser: {
    name: string
    email: string
    password: string
  }): Promise<UserType> => {
    try {
      const { data } = await api.post('/auth/register', newUser)
      return data
    } catch (error: unknown) {
      throw new Error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'Registration failed'
      )
    }
  }

  const updateUser = async (updatedUser: Partial<UserType>) => {
    try {
      if (
        updatedUser.profilePictureFile &&
        updatedUser.useGooglePicture === undefined
      ) {
        const formData = new FormData()
        for (const [key, value] of Object.entries(updatedUser)) {
          if (key === 'id' || key === 'profilePictureFile') continue
          if (
            value !== null &&
            typeof value === 'object' &&
            !(value instanceof File)
          ) {
            formData.append(key, JSON.stringify(value))
          } else if (value !== undefined) {
            formData.append(key, value as string | Blob)
          }
        }
        if (updatedUser.profilePictureFile instanceof File) {
          formData.append('profilePictureFile', updatedUser.profilePictureFile)
        }
        const { data } = await api.put<UserType>(
          `/users/${updatedUser.id}`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        )
        updateUserStore(data)
        return data
      }

      const { data } = await api.put<UserType>(
        `/users/${updatedUser.id}`,
        updatedUser
      )
      updateUserStore(data)
      return data
    } catch (error: unknown) {
      const errorData =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'Update failed'
      throw new Error(errorData)
    }
  }

  const logout = () => {
    clearUser()
  }

  const passwordRecover = async (email: string) => {
    try {
      const { data } = await api.post('/auth/password-recover', { email })
      if (!data) throw new Error('Error on request to password recover')
      return data.message
    } catch (error: unknown) {
      throw new Error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'Password recovery failed'
      )
    }
  }

  const resetPassword = async (newPassword: {
    token: string
    password: string
  }) => {
    try {
      const { data } = await api.post('/auth/reset-password', newPassword)
      if (!data) throw new Error('Error on request to reset password')
      return data.message
    } catch (error: unknown) {
      throw new Error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'Password reset failed'
      )
    }
  }

  const getBasalMetabolicRate = (): number | null => {
    if (!user?.currentWeight || !user.height || !user.birthDate || !user.sex) {
      return null
    }
    const weight = Number.parseFloat(user.currentWeight)
    const height = Number.parseFloat(user.height)
    const birthDate = new Date(user.birthDate)
    const age = new Date().getFullYear() - birthDate.getFullYear()

    if (user.sex === 'male') {
      return 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age
    }
    return 447.593 + 9.247 * weight + 3.098 * height - 4.33 * age
  }

  return {
    user,
    login,
    logout,
    createUser,
    getUser,
    updateUser,
    passwordRecover,
    resetPassword,
    token,
    getBasalMetabolicRate,
    loginWithGoogle,
    validateToken,
    // Legacy stubs kept for backward compatibility
    createRelationship: async () => ({ success: true }),
    getRelationships: async () => [],
    updateRelationship: async () => undefined,
  }
}

export default useUser
