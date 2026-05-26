import api from '@/lib/api'
import type {
  TrainingWeekFormData,
  trainingWeekSchema,
} from '@/schemas/trainingWeekSchema'
import type { TrainingDayType, TrainingWeekType } from '@/types/TrainingType'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDays, format, isWithinInterval, parseISO } from 'date-fns'
import type { z } from 'zod'

type TrainingData = z.infer<typeof trainingWeekSchema>

// ---------------------------------------------------------------------------
// Query keys
// ---------------------------------------------------------------------------
export const trainingKeys = {
  all: ['training-weeks'] as const,
  detail: (id: string) => [...trainingKeys.all, id] as const,
}

// ---------------------------------------------------------------------------
// Query hooks
// ---------------------------------------------------------------------------
export function useTrainingWeeks() {
  return useQuery({
    queryKey: trainingKeys.all,
    queryFn: () =>
      api.get<TrainingWeekType[]>('/training-weeks').then(r => r.data),
  })
}

export function useTrainingWeek(id: string) {
  return useQuery({
    queryKey: trainingKeys.detail(id),
    queryFn: () =>
      api.get<TrainingWeekType>(`/training-weeks/${id}`).then(r => r.data),
    enabled: !!id,
  })
}

// ---------------------------------------------------------------------------
// Mutation hooks
// ---------------------------------------------------------------------------
export function useCreateTraining() {
  const queryClient = useQueryClient()
  return useMutation<TrainingWeekType, Error, TrainingData>({
    mutationFn: data =>
      api.post<TrainingWeekType>('/training-weeks', data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trainingKeys.all })
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao criar treino'
      throw new Error(message)
    },
  })
}

export function useUpdateTraining() {
  const queryClient = useQueryClient()
  return useMutation<TrainingWeekType, Error, TrainingWeekFormData>({
    mutationFn: data =>
      api
        .put<TrainingWeekType>(`/training-weeks/${data.id}`, data)
        .then(r => r.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: trainingKeys.all })
      if (variables.id) {
        queryClient.invalidateQueries({
          queryKey: trainingKeys.detail(variables.id),
        })
      }
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Falha ao atualizar treino'
      throw new Error(message)
    },
  })
}

export function useDeleteTraining() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, string>({
    mutationFn: id => api.delete(`/training-weeks/${id}`).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trainingKeys.all })
    },
  })
}

// ---------------------------------------------------------------------------
// Pure helper functions (not hooks)
// ---------------------------------------------------------------------------
export function isCurrentWeek(
  startDate: Date | string | undefined,
  endDate?: Date | string | undefined
): boolean {
  if (!startDate) return false

  const today = new Date()
  const start = typeof startDate === 'string' ? parseISO(startDate) : startDate
  const end = endDate
    ? typeof endDate === 'string'
      ? parseISO(endDate)
      : endDate
    : addDays(start, 6)

  return isWithinInterval(today, { start, end })
}

export function getCurrentTrainingDay(
  trainingWeek: TrainingWeekType
): TrainingDayType | null {
  if (!trainingWeek?.trainingDays) return null

  const today = format(new Date(), 'EEEE')
  return trainingWeek.trainingDays.find(day => day.dayOfWeek === today) ?? null
}

export function getCurrentWeekInfo(trainingWeeks: TrainingWeekType[]) {
  if (!trainingWeeks?.length) return null

  const currentWeek = trainingWeeks.find(
    week => week.startDate && isCurrentWeek(week.startDate, week.endDate)
  )
  if (!currentWeek) return null

  const currentDay = getCurrentTrainingDay(currentWeek)

  return {
    week: currentWeek,
    day: currentDay,
    progress: {
      totalDays: currentWeek.trainingDays.length,
      completedDays: currentWeek.trainingDays.filter(d => d.isCompleted).length,
      totalExercises: currentWeek.trainingDays.reduce(
        (total, day) => total + (day.exercises?.length ?? 0),
        0
      ),
      completedExercises: currentWeek.trainingDays.reduce(
        (total, day) =>
          total + (day.exercises?.filter(ex => ex.isCompleted)?.length ?? 0),
        0
      ),
    },
  }
}
