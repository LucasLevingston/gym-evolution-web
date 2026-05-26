'use client'

import { env } from '@/env'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'

export interface Exercise {
  id: string
  name: string
  bodyPart: string
  target: string
  equipment: string
  gifUrl?: string
  secondaryMuscles?: string[]
  instructions?: string[]
}

// ─── Local fallback database ────────────────────────────────────────────────

const localExercises: Exercise[] = [
  {
    id: '0001',
    name: 'Supino Reto',
    bodyPart: 'peito',
    target: 'peitoral',
    equipment: 'barra',
  },
  {
    id: '0002',
    name: 'Supino Inclinado',
    bodyPart: 'peito',
    target: 'peitoral superior',
    equipment: 'barra',
  },
  {
    id: '0003',
    name: 'Crucifixo com Halteres',
    bodyPart: 'peito',
    target: 'peitoral',
    equipment: 'halteres',
  },
  {
    id: '0004',
    name: 'Barra Fixa',
    bodyPart: 'costas',
    target: 'latíssimo',
    equipment: 'peso corporal',
  },
  {
    id: '0005',
    name: 'Puxada na Frente',
    bodyPart: 'costas',
    target: 'latíssimo',
    equipment: 'cabo',
  },
  {
    id: '0006',
    name: 'Remada Curvada',
    bodyPart: 'costas',
    target: 'costas superior',
    equipment: 'barra',
  },
  {
    id: '0007',
    name: 'Levantamento Terra',
    bodyPart: 'costas',
    target: 'lombar',
    equipment: 'barra',
  },
  {
    id: '0008',
    name: 'Agachamento',
    bodyPart: 'pernas',
    target: 'quadríceps',
    equipment: 'barra',
  },
  {
    id: '0009',
    name: 'Leg Press',
    bodyPart: 'pernas',
    target: 'quadríceps',
    equipment: 'máquina',
  },
  {
    id: '0010',
    name: 'Extensão de Pernas',
    bodyPart: 'pernas',
    target: 'quadríceps',
    equipment: 'máquina',
  },
  {
    id: '0011',
    name: 'Flexão de Pernas',
    bodyPart: 'pernas',
    target: 'isquiotibiais',
    equipment: 'máquina',
  },
  {
    id: '0012',
    name: 'Elevação de Panturrilha',
    bodyPart: 'pernas',
    target: 'panturrilhas',
    equipment: 'máquina',
  },
  {
    id: '0013',
    name: 'Desenvolvimento com Barra',
    bodyPart: 'ombros',
    target: 'deltoides',
    equipment: 'barra',
  },
  {
    id: '0014',
    name: 'Elevação Lateral',
    bodyPart: 'ombros',
    target: 'deltoides laterais',
    equipment: 'halteres',
  },
  {
    id: '0015',
    name: 'Elevação Frontal',
    bodyPart: 'ombros',
    target: 'deltoides anteriores',
    equipment: 'halteres',
  },
  {
    id: '0016',
    name: 'Rosca Direta',
    bodyPart: 'bíceps',
    target: 'bíceps',
    equipment: 'halteres',
  },
  {
    id: '0017',
    name: 'Rosca Martelo',
    bodyPart: 'bíceps',
    target: 'bíceps',
    equipment: 'halteres',
  },
  {
    id: '0018',
    name: 'Rosca Scott',
    bodyPart: 'bíceps',
    target: 'bíceps',
    equipment: 'barra',
  },
  {
    id: '0019',
    name: 'Tríceps Pulley',
    bodyPart: 'tríceps',
    target: 'tríceps',
    equipment: 'cabo',
  },
  {
    id: '0020',
    name: 'Tríceps Francês',
    bodyPart: 'tríceps',
    target: 'tríceps',
    equipment: 'halteres',
  },
  {
    id: '0021',
    name: 'Abdominal Tradicional',
    bodyPart: 'abdômen',
    target: 'abdominais',
    equipment: 'peso corporal',
  },
  {
    id: '0022',
    name: 'Prancha',
    bodyPart: 'abdômen',
    target: 'abdominais',
    equipment: 'peso corporal',
  },
]

export const bodyParts = Array.from(
  new Set(localExercises.map(e => e.bodyPart))
)

// ─── ExerciseDB API helpers ──────────────────────────────────────────────────

const RAPIDAPI_HOST = 'exercisedb.p.rapidapi.com'
const API_BASE = 'https://exercisedb.p.rapidapi.com'

function rapidApiHeaders() {
  return {
    'X-RapidAPI-Key': env.NEXT_PUBLIC_RAPIDAPI_KEY,
    'X-RapidAPI-Host': RAPIDAPI_HOST,
  }
}

async function fetchExercisesByBodyPart(bodyPart: string): Promise<Exercise[]> {
  const res = await fetch(
    `${API_BASE}/exercises/bodyPart/${encodeURIComponent(bodyPart)}?limit=50`,
    {
      headers: rapidApiHeaders(),
    }
  )
  if (!res.ok) throw new Error('ExerciseDB fetch failed')
  return res.json()
}

async function searchExercisesByName(name: string): Promise<Exercise[]> {
  const res = await fetch(
    `${API_BASE}/exercises/name/${encodeURIComponent(name.toLowerCase())}?limit=20`,
    {
      headers: rapidApiHeaders(),
    }
  )
  if (!res.ok) throw new Error('ExerciseDB fetch failed')
  return res.json()
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useExerciseLibrary(
  initialExerciseName = '',
  muscleGroups: string[] = []
) {
  const [searchTerm, setSearchTerm] = useState(initialExerciseName)
  const [debouncedTerm, setDebouncedTerm] = useState(initialExerciseName)

  const hasApiKey = Boolean(env.NEXT_PUBLIC_RAPIDAPI_KEY)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedTerm(searchTerm), 300)
    return () => clearTimeout(t)
  }, [searchTerm])

  const parsedGroups = useMemo(
    () => (Array.isArray(muscleGroups) ? muscleGroups : []),
    [muscleGroups]
  )

  const apiBodyPart = parsedGroups[0]?.toLowerCase()

  const { data: apiByBodyPart, isLoading: loadingBodyPart } = useQuery({
    queryKey: ['exercises', 'bodyPart', apiBodyPart],
    queryFn: () => fetchExercisesByBodyPart(apiBodyPart ?? ''),
    enabled: hasApiKey && Boolean(apiBodyPart) && !debouncedTerm,
    staleTime: 1000 * 60 * 60,
  })

  const { data: apiByName, isLoading: loadingName } = useQuery({
    queryKey: ['exercises', 'name', debouncedTerm],
    queryFn: () => searchExercisesByName(debouncedTerm),
    enabled: hasApiKey && debouncedTerm.length >= 2,
    staleTime: 1000 * 60 * 5,
  })

  const suggestions = useMemo(() => {
    if (hasApiKey) {
      if (debouncedTerm.length >= 2 && apiByName) return apiByName
      if (apiBodyPart && apiByBodyPart) return apiByBodyPart
      return []
    }

    let pool = debouncedTerm.length >= 2 ? localExercises : [...localExercises]

    if (parsedGroups.length > 0) {
      pool = pool.filter(e =>
        parsedGroups.some(g => e.bodyPart.toLowerCase() === g.toLowerCase())
      )
    }

    if (debouncedTerm.length >= 2) {
      pool = pool.filter(e =>
        e.name.toLowerCase().includes(debouncedTerm.toLowerCase())
      )
    }

    return pool.slice(0, 20)
  }, [
    hasApiKey,
    debouncedTerm,
    apiByName,
    apiBodyPart,
    apiByBodyPart,
    parsedGroups,
  ])

  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null
  )

  const selectExercise = (exercise: Exercise) => {
    setSelectedExercise(exercise)
    return exercise
  }

  return {
    searchTerm,
    setSearchTerm,
    suggestions,
    isSearching: loadingBodyPart || loadingName,
    searchExercises: () => {},
    selectExercise,
    selectedExercise,
    bodyParts,
  }
}
