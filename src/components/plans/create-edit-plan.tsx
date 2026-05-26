'use client'

import type React from 'react'
import { useEffect, useState } from 'react'

import LoadingSpinner from '@/components/LoadingSpinner'
import { FeatureSelector } from '@/components/plans/feature-selector'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useNavigate } from '@/hooks/use-navigate'
import { useCreatePlan, usePlan, useUpdatePlan } from '@/hooks/use-plans'
import api from '@/lib/api'
import { type Feature } from '@/types/PlanType'
import type { Plan } from '@/types/PlanType'
import { useParams } from 'next/navigation'
import { toast } from 'sonner'

export default function CreateEditPlan() {
  const navigate = useNavigate()
  const params = useParams<{ id?: string }>()
  const id = params?.id as string | undefined
  const isEditing = !!id

  const createPlanMutation = useCreatePlan()
  const updatePlanMutation = useUpdatePlan()
  const { data: existingPlan, isLoading: planLoading } = usePlan(id ?? '')

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState('')
  const [selectedFeatures, setSelectedFeatures] = useState<Feature[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (existingPlan) {
      setName(existingPlan.name)
      setDescription(existingPlan.description ?? '')
      setPrice(existingPlan.price.toString())
      setDuration(existingPlan.duration.toString())
      if (existingPlan.features && Array.isArray(existingPlan.features)) {
        if (typeof existingPlan.features[0] !== 'string') {
          setSelectedFeatures(existingPlan.features)
        }
      }
    }
  }, [existingPlan])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name || !description || !price || !duration) {
      toast.error('Por favor, preencha todos os campos obrigatórios')
      return
    }

    try {
      setIsSubmitting(true)

      const planData = {
        name,
        description,
        price: Number.parseFloat(price),
        duration: Number.parseInt(duration),
        features: selectedFeatures,
        isActive: true,
      }

      if (isEditing && id) {
        await updatePlanMutation.mutateAsync({ id, plan: planData })
        toast.success('Plano atualizado com sucesso')
      } else {
        // createPlan requires professionalId — fetch from user store or pass as needed
        const { data: me } = await api.get<{ id: string }>('/users/me')
        await createPlanMutation.mutateAsync({
          ...planData,
          professionalId: me.id,
        })
        toast.success('Plano criado com sucesso')
      }

      navigate('/professional-plans')
    } catch (error) {
      console.error('Error saving plan:', error)
      toast.error('Falha ao salvar o plano')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isEditing && planLoading) {
    return <LoadingSpinner />
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">
        {isEditing ? 'Editar Plano' : 'Criar Novo Plano'}
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>Informações do Plano</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Nome do Plano</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Ex: Plano Premium"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Descreva os benefícios do plano"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="price">Preço (R$)</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder="99.90"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="duration">Duração (dias)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                    placeholder="30"
                    required
                  />
                </div>
              </div>

              <FeatureSelector
                selectedFeatures={selectedFeatures}
                onFeaturesChange={setSelectedFeatures}
              />
            </div>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/professional-plans')}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    {isEditing ? 'Atualizando...' : 'Criando...'}
                  </>
                ) : (
                  <>{isEditing ? 'Atualizar Plano' : 'Criar Plano'}</>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
