'use client'

import api from '@/lib/api'
import type { TrainingWeekFormData } from '@/schemas/trainingWeekSchema'
import type { Professional, Task } from '@/types/ProfessionalType'
import type { ProfessionalSettings } from '@/types/userType'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const professionalKeys = {
  all: ['professionals'] as const,
  lists: () => [...professionalKeys.all, 'list'] as const,
  nutritionists: () => [...professionalKeys.lists(), 'nutritionists'] as const,
  trainers: () => [...professionalKeys.lists(), 'trainers'] as const,
  detail: (id: string) => [...professionalKeys.all, id] as const,
  clients: (id: string) => [...professionalKeys.all, id, 'clients'] as const,
  tasks: (id: string) => [...professionalKeys.all, id, 'tasks'] as const,
  metrics: (id: string, timeRange: string) =>
    [...professionalKeys.all, id, 'metrics', timeRange] as const,
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface CreateTrainingForClientParams extends TrainingWeekFormData {
  clientId: string
  featureId: string
  purchaseId: string
  professionalId: string
}

type CreateDietForClientParams = Record<string, unknown>

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useNutritionists() {
  return useQuery({
    queryKey: professionalKeys.nutritionists(),
    queryFn: () =>
      api.get<Professional[]>('/professionals/nutritionists').then(r => r.data),
  })
}

export function useTrainers() {
  return useQuery({
    queryKey: professionalKeys.trainers(),
    queryFn: () =>
      api.get<Professional[]>('/professionals/trainers').then(r => r.data),
  })
}

export function useProfessionals() {
  return useQuery({
    queryKey: professionalKeys.lists(),
    queryFn: () =>
      api.get<Professional[]>('/professionals/all').then(r => r.data),
  })
}

export function useProfessional(id: string) {
  return useQuery({
    queryKey: professionalKeys.detail(id),
    queryFn: () =>
      api.get<Professional>(`/professionals/${id}`).then(r => r.data),
    enabled: !!id,
  })
}

export function useProfessionalClients(id: string) {
  return useQuery({
    queryKey: professionalKeys.clients(id),
    queryFn: () =>
      api.get(`/professionals/get-clients/${id}`).then(r => r.data),
    enabled: !!id,
  })
}

export function useProfessionalTasks(id: string) {
  return useQuery({
    queryKey: professionalKeys.tasks(id),
    queryFn: () =>
      api.get<Task[]>(`/professionals/${id}/tasks`).then(r => r.data),
    enabled: !!id,
  })
}

export function useProfessionalMetrics(id: string, timeRange: string) {
  return useQuery({
    queryKey: professionalKeys.metrics(id, timeRange),
    queryFn: () =>
      api
        .get(`/professionals/${id}/metrics?timeRange=${timeRange}`)
        .then(r => r.data),
    enabled: !!id && !!timeRange,
  })
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useRegisterProfessional() {
  const queryClient = useQueryClient()
  return useMutation<{ success: boolean; message: string }, Error, FormData>({
    mutationFn: formData =>
      api
        .post('/professionals/register', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        .then(r => ({
          success: true,
          message:
            r.data.message || 'Cadastro profissional enviado com sucesso',
        })),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: professionalKeys.all })
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao enviar cadastro profissional'
      toast.error(message)
    },
  })
}

export function useUpdateProfessionalSettings() {
  const queryClient = useQueryClient()
  return useMutation<unknown, Error, ProfessionalSettings>({
    mutationFn: professionalSettings =>
      api
        .put(`/professionals/${professionalSettings.userId}`, {
          professionalSettings,
        })
        .then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: professionalKeys.all })
      toast.success('Configurações atualizadas com sucesso')
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao atualizar configurações'
      toast.error(message)
    },
  })
}

export function useCreateProfessionalSettings() {
  const queryClient = useQueryClient()
  return useMutation<unknown, Error, ProfessionalSettings>({
    mutationFn: professionalSettings =>
      api.post('/professionals', { professionalSettings }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: professionalKeys.all })
      toast.success('Configurações criadas com sucesso')
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao criar configurações'
      toast.error(message)
    },
  })
}

export function useApproveProfessional() {
  const queryClient = useQueryClient()
  return useMutation<unknown, Error, string>({
    mutationFn: professionalId =>
      api.get(`/professionals/approve/${professionalId}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: professionalKeys.all })
      toast.success('Profissional aprovado com sucesso')
    },
    onError: () => toast.error('Falha ao aprovar profissional'),
  })
}

export function useRejectProfessional() {
  const queryClient = useQueryClient()
  return useMutation<unknown, Error, { id: string; reason: string }>({
    mutationFn: ({ id, reason }) =>
      api.post(`/professionals/reject/${id}`, { reason }).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: professionalKeys.all })
      toast.success('Profissional rejeitado com sucesso')
    },
    onError: () => toast.error('Falha ao rejeitar profissional'),
  })
}

export function useCreateTrainingForClient() {
  const queryClient = useQueryClient()
  return useMutation<unknown, Error, CreateTrainingForClientParams>({
    mutationFn: newTrainingWeekData => {
      const formattedData = {
        weekNumber: newTrainingWeekData.weekNumber,
        startDate: newTrainingWeekData.startDate,
        endDate: newTrainingWeekData.endDate,
        information: newTrainingWeekData.information,
        clientId: newTrainingWeekData.clientId,
        purchaseId: newTrainingWeekData.purchaseId,
        featureId: newTrainingWeekData.featureId,
        trainingDays: newTrainingWeekData.trainingDays.map(day => ({
          muscleGroups: day.muscleGroups,
          dayOfWeek: day.dayOfWeek,
          comments: day.comments,
          exercises: day.exercises.map(exercise => ({
            name: exercise.name,
            variation: exercise.variation,
            repetitions: exercise.repetitions,
            sets: exercise.sets,
            seriesResults: exercise.seriesResults,
          })),
        })),
      }
      return api
        .post('/professionals/client/training', { trainingWeek: formattedData })
        .then(r => r.data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: professionalKeys.all })
    },
    onError: () => toast.error('Falha ao criar treino para cliente'),
  })
}

export function useCreateDietForClient() {
  const queryClient = useQueryClient()
  return useMutation<unknown, Error, CreateDietForClientParams>({
    mutationFn: newDietData =>
      api
        .post('/professionals/client/diet', { diet: newDietData })
        .then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: professionalKeys.all })
    },
    onError: () => toast.error('Falha ao criar dieta para cliente'),
  })
}
