'use client'

import {
  ContainerContent,
  ContainerHeader,
  ContainerTitle,
} from '@/components/Container'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFeature } from '@/hooks/use-feedback'
import { useNavigate } from '@/hooks/use-navigate'
import useUser from '@/hooks/user-hooks'
import api from '@/lib/api'
import { formatDate } from '@/static'
import { useQuery } from '@tanstack/react-query'
import {
  AlertCircle,
  Apple,
  ArrowLeft,
  Calendar,
  Dumbbell,
  Edit,
  ExternalLink,
  LineChart,
  MessageSquare,
  RotateCcw,
  Trash2,
  TrendingUp,
  User,
  Video,
} from 'lucide-react'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

export default function FeedbackDetails() {
  const { featureId } = useParams()
  const id = Array.isArray(featureId) ? featureId[0] : (featureId ?? '')
  const navigate = useNavigate()
  const { user } = useUser()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const {
    data: feature,
    isLoading: featureLoading,
    isError: featureError,
  } = useFeature(id)

  const planId: string = feature?.planId ?? ''

  const { data: purchasesData = [], isLoading: purchasesLoading } = useQuery({
    queryKey: ['purchases', 'plan', planId],
    queryFn: () =>
      api.get(`/purchases?planId=${planId}`).then(r => r.data ?? []),
    enabled: !!planId,
  })

  const purchase = purchasesData[0] ?? null
  const buyerId: string = purchase?.buyerId ?? ''
  const professionalId: string = purchase?.professionalId ?? ''

  const { data: client = null } = useQuery({
    queryKey: ['users', buyerId],
    queryFn: () => api.get(`/users/${buyerId}`).then(r => r.data),
    enabled: !!buyerId,
  })

  const { data: professional = null } = useQuery({
    queryKey: ['users', professionalId],
    queryFn: () => api.get(`/users/${professionalId}`).then(r => r.data),
    enabled: !!professionalId,
  })

  const { data: planData } = useQuery({
    queryKey: ['plans', planId],
    queryFn: () => api.get(`/plans/${planId}`).then(r => r.data),
    enabled: !!planId,
  })
  const features = planData?.features ?? []

  const { data: trainingWeeks = [] } = useQuery({
    queryKey: ['training-weeks', 'user', buyerId],
    queryFn: () =>
      api.get(`/training-weeks?userId=${buyerId}`).then(r => r.data ?? []),
    enabled: !!buyerId,
  })

  const { data: diets = [] } = useQuery({
    queryKey: ['diets', 'user', buyerId],
    queryFn: () => api.get(`/diets?userId=${buyerId}`).then(r => r.data ?? []),
    enabled: !!buyerId,
  })

  const { data: weights = [] } = useQuery({
    queryKey: ['weights', 'user', buyerId],
    queryFn: () =>
      api.get(`/weights?userId=${buyerId}`).then(r => r.data ?? []),
    enabled: !!buyerId,
  })

  const { data: consultations = [] } = useQuery({
    queryKey: ['meetings', 'consultation', buyerId],
    queryFn: () =>
      api
        .get(`/meetings?studentId=${buyerId}&type=CONSULTATION`)
        .then(r => r.data ?? []),
    enabled: !!buyerId,
  })

  const { data: returns = [] } = useQuery({
    queryKey: ['meetings', 'return', buyerId],
    queryFn: () =>
      api
        .get(`/meetings?studentId=${buyerId}&type=RETURN`)
        .then(r => r.data ?? []),
    enabled: !!buyerId,
  })

  const isLoading = featureLoading || purchasesLoading
  const error = featureError ? 'Falha ao carregar dados do feedback' : null

  const handleDelete = async () => {
    if (!feature) return

    try {
      await api.patch(`/features/${feature.id}`, {
        feedback: '',
        isFeedback: false,
        dateToResolve: null,
        linkToResolve: null,
      })

      toast.success('Feedback excluído com sucesso', {
        description: 'O feedback foi removido permanentemente.',
      })

      navigate('/feedback/list')
    } catch (err) {
      console.error('Erro ao excluir feedback:', err)
      toast.error('Erro ao excluir', {
        description: 'Não foi possível excluir o feedback. Tente novamente.',
      })
    } finally {
      setDeleteDialogOpen(false)
    }
  }

  const calculateTrainingProgress = () => {
    if (!trainingWeeks || trainingWeeks.length === 0) return 0

    const latestTrainingWeek = trainingWeeks[trainingWeeks.length - 1]

    if (!latestTrainingWeek || !latestTrainingWeek.trainingDays) return 0

    const totalExercises = latestTrainingWeek.trainingDays.reduce(
      (total: number, day: { exercises?: { isCompleted?: boolean }[] }) =>
        total + (day.exercises?.length || 0),
      0
    )

    const completedExercises = latestTrainingWeek.trainingDays.reduce(
      (total: number, day: { exercises?: { isCompleted?: boolean }[] }) =>
        total +
        (day.exercises?.filter(
          (ex: { isCompleted?: boolean }) => ex.isCompleted
        )?.length || 0),
      0
    )

    return totalExercises > 0
      ? Math.round((completedExercises / totalExercises) * 100)
      : 0
  }

  const calculateDietProgress = () => {
    if (!diets || diets.length === 0) return 0

    const latestDiet = diets[diets.length - 1]

    if (!latestDiet || !latestDiet.meals) return 0

    const totalMeals = latestDiet.meals.length
    const completedMeals = latestDiet.meals.filter(
      (meal: { isCompleted?: boolean }) => meal.isCompleted
    ).length

    return totalMeals > 0 ? Math.round((completedMeals / totalMeals) * 100) : 0
  }

  const calculateWeightChange = () => {
    if (!weights || weights.length < 2) return null

    const sortedWeights = [...weights].sort(
      (
        a: { date: string; weight: string },
        b: { date: string; weight: string }
      ) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )

    const firstWeight = Number.parseFloat(sortedWeights[0].weight)
    const lastWeight = Number.parseFloat(
      sortedWeights[sortedWeights.length - 1].weight
    )

    return {
      initial: firstWeight,
      current: lastWeight,
      change: lastWeight - firstWeight,
      percentage: ((lastWeight - firstWeight) / firstWeight) * 100,
    }
  }

  const getFeatureIcon = (feature: any) => {
    if (feature.isTrainingWeek)
      return <Dumbbell className="h-4 w-4 text-blue-500" />
    if (feature.isDiet) return <Apple className="h-4 w-4 text-green-500" />
    if (feature.isConsultation)
      return <Video className="h-4 w-4 text-amber-500" />
    if (feature.isReturn)
      return <RotateCcw className="h-4 w-4 text-indigo-500" />
    return <MessageSquare className="h-4 w-4 text-gray-500" />
  }

  const getFeatureType = (feature: any) => {
    const types = []
    if (feature.isTrainingWeek) types.push('Treino')
    if (feature.isDiet) types.push('Dieta')
    if (feature.isConsultation) types.push('Consulta')
    if (feature.isReturn) types.push('Retorno')
    return types.length > 0 ? types.join(' e ') : 'Outro'
  }

  if (isLoading) {
    return (
      <ContainerContent>
        <LoadingSpinner />
      </ContainerContent>
    )
  }

  if (error || !feature || !feature?.feedback) {
    return (
      <ContainerContent>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>
            {error || 'Feedback não encontrado'}
          </AlertDescription>
        </Alert>
        <Button onClick={() => navigate('/feedback/list')} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar para Lista
        </Button>
      </ContainerContent>
    )
  }

  const canEdit = user?.id === professional?.id

  return (
    <>
      <ContainerHeader>
        <ContainerTitle>{feature.name} - Feedback</ContainerTitle>
        <section className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/feedback/list')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para Lista
          </Button>

          {canEdit && (
            <>
              <Button
                variant="outline"
                onClick={() =>
                  navigate(
                    `/feedback/create?purchaseId=${purchase?.id}&clientId=${client?.id}&professionalId=${professional?.id}&edit=true`
                  )
                }
              >
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Button>

              <Dialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button variant="destructive">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Excluir
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirmar exclusão</DialogTitle>
                    <DialogDescription>
                      Tem certeza que deseja excluir este feedback? Esta ação
                      não pode ser desfeita.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setDeleteDialogOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button variant="destructive" onClick={handleDelete}>
                      Excluir
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          )}
        </section>
      </ContainerHeader>

      <ContainerContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Coluna principal - Conteúdo do feedback */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{feature.name}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Atualizado em {formatDate(feature.updatedAt)}
                    </p>
                  </div>
                  <Badge variant="outline" className="bg-blue-500 text-white">
                    Feedback
                  </Badge>
                </div>
                <div className="flex items-center mt-2">
                  <Badge className="mr-2" variant="outline">
                    {getFeatureType(feature)}
                  </Badge>
                  {feature.dateToResolve && (
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-1" />
                      Data limite: {formatDate(feature.dateToResolve)}
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent>
                <Tabs defaultValue="feedback">
                  <TabsList className="grid grid-cols-2">
                    <TabsTrigger value="feedback">Feedback</TabsTrigger>
                    <TabsTrigger value="progress">
                      Análise de Progresso
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="feedback" className="pt-4">
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <p className="whitespace-pre-line">{feature.feedback}</p>
                    </div>

                    {feature.linkToResolve && (
                      <div className="mt-6">
                        <Button variant="outline" asChild className="w-full">
                          <a
                            href={feature.linkToResolve}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Acessar Link Relacionado
                          </a>
                        </Button>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="progress" className="space-y-6 pt-4">
                    {/* Resumo do progresso */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">
                            Progresso do Treino
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Conclusão</span>
                              <span className="font-medium">
                                {calculateTrainingProgress()}%
                              </span>
                            </div>
                            <Progress
                              value={calculateTrainingProgress()}
                              className="h-2"
                            />
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">
                            Progresso da Dieta
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Conclusão</span>
                              <span className="font-medium">
                                {calculateDietProgress()}%
                              </span>
                            </div>
                            <Progress
                              value={calculateDietProgress()}
                              className="h-2"
                            />
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Análise de peso */}
                    {calculateWeightChange() && (
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">
                            Evolução de Peso
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Peso Inicial
                              </p>
                              <p className="text-lg font-medium">
                                {calculateWeightChange()?.initial} kg
                              </p>
                            </div>
                            <div className="flex items-center">
                              {(calculateWeightChange()?.change ?? 0) > 0 ? (
                                <TrendingUp className="h-5 w-5 text-red-500 mr-1" />
                              ) : (
                                <TrendingUp className="h-5 w-5 text-green-500 mr-1 rotate-180" />
                              )}
                              <span
                                className={`text-lg font-medium ${(calculateWeightChange()?.change ?? 0) > 0 ? 'text-red-500' : 'text-green-500'}`}
                              >
                                {(calculateWeightChange()?.change ?? 0) > 0
                                  ? '+'
                                  : ''}
                                {calculateWeightChange()?.change.toFixed(1)} kg
                              </span>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Peso Atual
                              </p>
                              <p className="text-lg font-medium">
                                {calculateWeightChange()?.current} kg
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Consultas e Retornos */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">
                            Consultas
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {consultations && consultations.length > 0 ? (
                            consultations.map(
                              (consultation: {
                                id: string
                                startTime: string
                                status: string
                                title?: string
                              }) => (
                                <div
                                  key={consultation.id}
                                  className="border rounded-md p-2"
                                >
                                  <div className="flex justify-between items-center">
                                    <div className="flex items-center">
                                      <Video className="h-4 w-4 text-amber-500 mr-2" />
                                      <span className="text-sm">
                                        {formatDate(consultation.startTime)}
                                      </span>
                                    </div>
                                    <Badge variant="outline">
                                      {consultation.status}
                                    </Badge>
                                  </div>
                                  {consultation.title && (
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {consultation.title}
                                    </p>
                                  )}
                                </div>
                              )
                            )
                          ) : (
                            <p className="text-sm text-muted-foreground">
                              Nenhuma consulta registrada
                            </p>
                          )}
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">
                            Retornos
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {returns && returns.length > 0 ? (
                            returns.map(
                              (returnMeeting: {
                                id: string
                                startTime: string
                                status: string
                                title?: string
                              }) => (
                                <div
                                  key={returnMeeting.id}
                                  className="border rounded-md p-2"
                                >
                                  <div className="flex justify-between items-center">
                                    <div className="flex items-center">
                                      <RotateCcw className="h-4 w-4 text-indigo-500 mr-2" />
                                      <span className="text-sm">
                                        {formatDate(returnMeeting.startTime)}
                                      </span>
                                    </div>
                                    <Badge variant="outline">
                                      {returnMeeting.status}
                                    </Badge>
                                  </div>
                                  {returnMeeting.title && (
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {returnMeeting.title}
                                    </p>
                                  )}
                                </div>
                              )
                            )
                          ) : (
                            <p className="text-sm text-muted-foreground">
                              Nenhum retorno registrado
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>

              <CardFooter className="flex justify-between border-t pt-6">
                <div className="flex items-center">
                  <MessageSquare className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span className="text-sm">
                    Feedback por {professional?.name}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Referente ao plano: {purchase?.Plan?.name}
                </div>
              </CardFooter>
            </Card>
          </div>

          {/* Coluna lateral - Informações do cliente e plano */}
          <div>
            <div className="space-y-6">
              {/* Card de informações do cliente */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Informações do Cliente
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {client ? (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-16 w-16">
                          <AvatarImage
                            src={client.imageUrl || '/placeholder.svg'}
                            alt={client.name}
                          />
                          <AvatarFallback>
                            {client.name
                              ? client.name
                                  .split(' ')
                                  .map((n: string) => n[0])
                                  .join('')
                                  .substring(0, 2)
                                  .toUpperCase()
                              : 'CL'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-medium">{client.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {client.email}
                          </p>
                          {client.phone && (
                            <p className="text-sm text-muted-foreground">
                              {client.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <div className="flex items-center text-sm">
                          <User className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span>
                            {client.sex || 'N/A'},{' '}
                            {client.currentWeight || 'N/A'}kg,{' '}
                            {client.height || 'N/A'}cm
                          </span>
                        </div>
                        {client.currentBf && (
                          <div className="flex items-center text-sm">
                            <LineChart className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span>BF: {client.currentBf}%</span>
                          </div>
                        )}
                        {client.birthDate && (
                          <div className="flex items-center text-sm">
                            <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span>{formatDate(client.birthDate)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      Dados do cliente não disponíveis
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Card de histórico de peso */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Histórico de Peso</CardTitle>
                </CardHeader>
                <CardContent>
                  {weights && weights.length > 0 ? (
                    <div className="space-y-3">
                      {weights
                        .slice(-5)
                        .reverse()
                        .map(
                          (weight: {
                            id: string
                            date: string
                            weight: string
                            bf?: string
                          }) => (
                            <div
                              key={weight.id}
                              className="flex justify-between items-center text-sm"
                            >
                              <span>{formatDate(weight.date)}</span>
                              <div className="flex items-center">
                                <span className="font-medium">
                                  {weight.weight} kg
                                </span>
                                {weight.bf && (
                                  <span className="text-muted-foreground ml-2">
                                    ({weight.bf}% BF)
                                  </span>
                                )}
                              </div>
                            </div>
                          )
                        )}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      Nenhum registro de peso disponível
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Card de features do plano */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Features do Plano</CardTitle>
                </CardHeader>
                <CardContent>
                  {features && features.length > 0 ? (
                    <div className="space-y-2">
                      {features.map(
                        (feat: {
                          id: string
                          name: string
                          isTrainingWeek?: boolean
                          isDiet?: boolean
                          isConsultation?: boolean
                          isReturn?: boolean
                        }) => (
                          <div
                            key={feat.id}
                            className={`flex items-center justify-between p-2 rounded-md ${feat.id === feature.id ? 'bg-muted' : ''}`}
                          >
                            <div className="flex items-center">
                              {getFeatureIcon(feat)}
                              <span className="ml-2 text-sm">{feat.name}</span>
                            </div>
                            <Badge variant="outline">
                              {getFeatureType(feat)}
                            </Badge>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      Nenhuma feature disponível
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Links para treinos e dietas */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Treinos e Dietas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium mb-2">
                      Treinos Recentes
                    </h4>
                    {trainingWeeks.length > 0 ? (
                      <div className="space-y-2">
                        {trainingWeeks
                          .slice(-3)
                          .reverse()
                          .map((week: { id: string; weekNumber: number }) => (
                            <div
                              key={week.id}
                              className="flex items-center justify-between text-sm"
                            >
                              <div className="flex items-center">
                                <Dumbbell className="h-4 w-4 text-blue-500 mr-2" />
                                <span>Semana {week.weekNumber}</span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2"
                                onClick={() => navigate(`/training/${week.id}`)}
                              >
                                Ver
                              </Button>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Nenhum treino registrado
                      </p>
                    )}
                  </div>

                  <Separator />

                  <div>
                    <h4 className="text-sm font-medium mb-2">
                      Dietas Recentes
                    </h4>
                    {diets.length > 0 ? (
                      <div className="space-y-2">
                        {diets
                          .slice(-3)
                          .reverse()
                          .map((diet: { id: string; weekNumber: number }) => (
                            <div
                              key={diet.id}
                              className="flex items-center justify-between text-sm"
                            >
                              <div className="flex items-center">
                                <Apple className="h-4 w-4 text-green-500 mr-2" />
                                <span>Semana {diet.weekNumber}</span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2"
                                onClick={() => navigate(`/diet/${diet.id}`)}
                              >
                                Ver
                              </Button>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Nenhuma dieta registrada
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </ContainerContent>
    </>
  )
}
