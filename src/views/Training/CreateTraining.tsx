'use client'

import {
  ContainerContent,
  ContainerHeader,
  ContainerTitle,
} from '@/components/Container'
import { TrainingWeekCard } from '@/components/training/training-week-card'
import { Button } from '@/components/ui/button'
import { usePurchase } from '@/hooks/purchase-hooks'
import { useLocation } from '@/hooks/use-location'
import { useNavigate } from '@/hooks/use-navigate'
import { useUser } from '@/hooks/user-hooks'
import { ClipboardIcon } from 'lucide-react'

export default function CreateTraining() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useUser()

  const searchParams = new URLSearchParams(location.search)
  const purchaseId = searchParams.get('purchaseId')
  const featureId = searchParams.get('featureId')
  const clientId = searchParams.get('clientId')
  const professionalId = searchParams.get('professionalId')

  const { data: purchase, isPending: loading } = usePurchase(purchaseId ?? '')
  const clientName = purchase?.buyer?.name ?? ''

  const initialData = {
    weekNumber: 1,
    trainingDays: [],
    information: '',
    startDate: new Date(),
    endDate: new Date(new Date().setDate(new Date().getDate() + 6)),
    isCompleted: false,
    userId: clientId || user?.id,
    purchaseId: purchaseId || undefined,
    featureId: featureId || undefined,
    professionalId: professionalId || user?.id,
  }

  return (
    <>
      <ContainerHeader>
        <div className="flex items-center">
          <ContainerTitle>
            {clientName
              ? `Criar Treino para ${clientName}`
              : 'Criar Novo Treino'}
          </ContainerTitle>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate('/training')} variant="secondary">
            Ver treinos
            <ClipboardIcon className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </ContainerHeader>
      <ContainerContent>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <p>Carregando...</p>
          </div>
        ) : (
          <TrainingWeekCard isCreating={true} initialData={initialData} />
        )}
      </ContainerContent>
    </>
  )
}
