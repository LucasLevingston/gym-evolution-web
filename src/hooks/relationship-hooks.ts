'use client'

import api from '@/lib/api'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface Relationship {
  id: string
  nutritionist?: {
    id: string
    name: string
    email: string
  } | null
  trainer?: {
    id: string
    name: string
    email: string
  } | null
  student?: {
    id: string
    name: string
    email: string
  } | null
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  createdAt: string
}

export interface CreateRelationshipDto {
  studentId: string
  nutritionistId?: string
  trainerId?: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
}

export interface UpdateRelationshipDto {
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
}

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const relationshipKeys = {
  all: ['relationships'] as const,
  byUser: (userId: string) =>
    [...relationshipKeys.all, 'user', userId] as const,
  detail: (id: string) => [...relationshipKeys.all, id] as const,
  students: (professionalId: string) =>
    [...relationshipKeys.all, 'students', professionalId] as const,
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useRelationships(userId: string) {
  return useQuery({
    queryKey: relationshipKeys.byUser(userId),
    queryFn: () =>
      api
        .get<Relationship[]>(`/relationships?userId=${userId}`)
        .then(r => r.data),
    enabled: !!userId,
  })
}

export function useRelationship(id: string) {
  return useQuery({
    queryKey: relationshipKeys.detail(id),
    queryFn: () =>
      api.get<Relationship>(`/relationships/${id}`).then(r => r.data),
    enabled: !!id,
  })
}

export function useStudents(professionalId: string) {
  return useQuery({
    queryKey: relationshipKeys.students(professionalId),
    queryFn: () =>
      api
        .get<Relationship[]>(
          `/relationships/students?professionalId=${professionalId}`
        )
        .then(r => r.data),
    enabled: !!professionalId,
  })
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useCreateRelationship() {
  const queryClient = useQueryClient()
  return useMutation<Relationship, Error, CreateRelationshipDto>({
    mutationFn: data =>
      api.post<Relationship>('/relationships', data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: relationshipKeys.all })
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || 'Falha ao criar relacionamento'
      toast.error(message)
    },
  })
}

export function useUpdateRelationship() {
  const queryClient = useQueryClient()
  return useMutation<
    Relationship,
    Error,
    { id: string; data: UpdateRelationshipDto }
  >({
    mutationFn: ({ id, data }) =>
      api.patch<Relationship>(`/relationships/${id}`, data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: relationshipKeys.all })
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || 'Falha ao atualizar relacionamento'
      toast.error(message)
    },
  })
}
