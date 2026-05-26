'use client'

import {
  ContainerContent,
  ContainerHeader,
  ContainerTitle,
} from '@/components/Container'
import { DietComponent } from '@/components/diet/DietComponent'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useDiet, useDiets } from '@/hooks/use-diets'
import { useNavigate } from '@/hooks/use-navigate'
import useUser from '@/hooks/user-hooks'
import { AlertCircle, ArrowLeft, PlusCircleIcon } from 'lucide-react'
import { useParams } from 'next/navigation'

export default function DietPlan() {
  const { id, dietId } = useParams<{ id: string; dietId: string }>()
  const navigate = useNavigate()
  const { user } = useUser()

  const { data: fetchedDiet, isPending: dietLoading } = useDiet(
    typeof dietId === 'string' ? dietId : ''
  )

  // Fallback: find diet in user's diets list when no dietId param
  const { isPending: dietsLoading } = useDiets()
  const userDiet = user?.diets
    ? id
      ? user.diets.find(d => d.id === id)
      : user.diets[user.diets.length - 1]
    : undefined

  const diet = dietId ? fetchedDiet : (userDiet ?? null)
  const isLoading = dietId ? dietLoading : dietsLoading
  const error = !isLoading && !diet ? 'Diet plan not found' : null

  if (isLoading) {
    return (
      <>
        <div className="container mx-auto p-4">
          <div className="flex items-center mb-6">
            <Button
              variant="ghost"
              onClick={() => navigate('/diet')}
              className="mr-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Skeleton className="h-10 w-64" />
          </div>
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-48 mb-2" />
              <Skeleton className="h-4 w-full max-w-md" />
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <Skeleton className="h-[400px] w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      </>
    )
  }

  return (
    <>
      <ContainerHeader>
        <ContainerTitle>
          Diet Plan{diet?.weekNumber ? ` - Week ${diet.weekNumber}` : ''}
        </ContainerTitle>
        <section className="flex gap-2">
          <>
            <Button
              onClick={() => navigate('/training/create')}
              variant="secondary"
            >
              Create new Diet
              <PlusCircleIcon className="h-4 w-4 ml-2" />
            </Button>
            <Button onClick={() => navigate('/diet/list')}>
              View past diets
            </Button>
          </>
        </section>
      </ContainerHeader>

      <ContainerContent>
        {diet ? (
          <DietComponent diet={diet} />
        ) : (
          <div>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {error || 'Diet plan not found'}
              </AlertDescription>
            </Alert>
            <Button onClick={() => navigate('/diet')} className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Diet Plans
            </Button>
          </div>
        )}
      </ContainerContent>
    </>
  )
}
