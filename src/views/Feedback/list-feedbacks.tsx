'use client'

import {
  ContainerContent,
  ContainerHeader,
  ContainerTitle,
} from '@/components/Container'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useFeedbacksGiven, useFeedbacksReceived } from '@/hooks/use-feedback'
import { useNavigate } from '@/hooks/use-navigate'
import useUser from '@/hooks/user-hooks'
import { formatDate } from '@/static'
import {
  ArrowUpDown,
  Calendar,
  ExternalLink,
  Filter,
  MessageSquare,
  PlusCircle,
  Search,
} from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMemo } from 'react'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Local types
// ---------------------------------------------------------------------------
type FeatureType =
  | 'TRAINING_WEEK'
  | 'DIET'
  | 'FEEDBACK'
  | 'CONSULTATION'
  | 'RETURN'
  | 'MATERIALS'

interface FeedbackFeature {
  id: string
  name: string
  type: FeatureType
  feedback: string | null
  isFeedback: boolean
  updatedAt: string
  linkToResolve?: string | null
  clientId?: string
  client?: { id: string; name: string; imageUrl?: string }
  professional?: { id: string; name: string; imageUrl?: string }
  [key: string]: unknown
}

// ---------------------------------------------------------------------------
// Feature type badge
// ---------------------------------------------------------------------------
function getFeatureTypeBadge(feature: FeedbackFeature) {
  switch (feature.type) {
    case 'TRAINING_WEEK':
      return <Badge className="bg-blue-500">Treino</Badge>
    case 'DIET':
      return <Badge className="bg-green-500">Dieta</Badge>
    case 'CONSULTATION':
      return <Badge className="bg-amber-500">Consulta</Badge>
    case 'RETURN':
      return <Badge className="bg-indigo-500">Retorno</Badge>
    case 'FEEDBACK':
      return <Badge className="bg-purple-500">Feedback</Badge>
    default:
      return <Badge variant="outline">Outro</Badge>
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function FeedbackList() {
  const navigate = useNavigate()
  const { user } = useUser()
  const isStudent = user?.role === 'STUDENT'

  // URL state
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const searchTerm = searchParams.get('q') ?? ''
  const filterType = searchParams.get('type')
  const filterClientId = searchParams.get('clientId')
  const sortKey = searchParams.get('sort') ?? 'updatedAt'
  const sortDir = (searchParams.get('dir') ?? 'descending') as
    | 'ascending'
    | 'descending'

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  // Data fetching
  const receivedQuery = useFeedbacksReceived()
  const givenQuery = useFeedbacksGiven()

  const {
    data: rawData,
    isLoading,
    isError,
  } = isStudent ? receivedQuery : givenQuery

  // Show toast on error (once, not on every render)
  useMemo(() => {
    if (isError) {
      toast.error('Erro ao carregar feedbacks', {
        description: 'Não foi possível carregar a lista de feedbacks.',
      })
    }
  }, [isError])

  // All feedbacks: only those that have a feedback field
  const feedbacks: FeedbackFeature[] = useMemo(() => {
    if (!rawData) return []
    return (rawData as FeedbackFeature[]).filter(
      feature => feature.isFeedback && feature.feedback
    )
  }, [rawData])

  // Filtered + sorted list (client-side)
  const filteredFeedbacks: FeedbackFeature[] = useMemo(() => {
    let result = [...feedbacks]

    // Search
    if (searchTerm) {
      const lower = searchTerm.toLowerCase()
      result = result.filter(
        f =>
          f.name?.toLowerCase().includes(lower) ||
          f.feedback?.toLowerCase().includes(lower) ||
          f.client?.name?.toLowerCase().includes(lower)
      )
    }

    // Type filter
    if (filterType) {
      result = result.filter(f => {
        switch (filterType) {
          case 'training':
            return f.type === 'TRAINING_WEEK'
          case 'diet':
            return f.type === 'DIET'
          case 'consultation':
            return f.type === 'CONSULTATION'
          case 'return':
            return f.type === 'RETURN'
          default:
            return true
        }
      })
    }

    // Client filter
    if (filterClientId) {
      result = result.filter(f => f.clientId === filterClientId)
    }

    // Sort
    result.sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (av === bv) return 0
      if (av == null) return sortDir === 'ascending' ? -1 : 1
      if (bv == null) return sortDir === 'ascending' ? 1 : -1
      if (av < bv) return sortDir === 'ascending' ? -1 : 1
      return sortDir === 'ascending' ? 1 : -1
    })

    return result
  }, [feedbacks, searchTerm, filterType, filterClientId, sortKey, sortDir])

  // Unique clients for filter dropdown
  const uniqueClients = useMemo(() => {
    const seen = new Set<string>()
    return feedbacks.reduce<{ id: string; name: string }[]>((acc, f) => {
      if (f.clientId && !seen.has(f.clientId)) {
        seen.add(f.clientId)
        acc.push({ id: f.clientId, name: f.client?.name ?? 'Cliente' })
      }
      return acc
    }, [])
  }, [feedbacks])

  // Handlers
  function handleSort(key: string) {
    if (sortKey === key) {
      setParam('dir', sortDir === 'ascending' ? 'descending' : 'ascending')
    } else {
      setParam('sort', key)
      setParam('dir', 'descending')
    }
  }

  return (
    <>
      <ContainerHeader>
        <ContainerTitle>Feedbacks</ContainerTitle>
        <section className="flex gap-2">
          {!isStudent && (
            <Button onClick={() => navigate('/feedback/create')}>
              Criar Novo Feedback
              <PlusCircle className="ml-2 h-4 w-4" />
            </Button>
          )}
        </section>
      </ContainerHeader>

      <ContainerContent>
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <CardTitle>
                {isStudent ? 'Feedbacks Recebidos' : 'Feedbacks Enviados'}
              </CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Buscar feedbacks..."
                    className="pl-8 w-full md:w-[250px]"
                    value={searchTerm}
                    onChange={e => setParam('q', e.target.value || null)}
                  />
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Filtrar por Tipo</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setParam('type', null)}>
                      Todos os tipos
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setParam('type', 'training')}
                    >
                      Treino
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setParam('type', 'diet')}>
                      Dieta
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setParam('type', 'consultation')}
                    >
                      Consulta
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setParam('type', 'return')}
                    >
                      Retorno
                    </DropdownMenuItem>

                    {!isStudent && uniqueClients.length > 0 && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>
                          Filtrar por Cliente
                        </DropdownMenuLabel>
                        <DropdownMenuItem
                          onClick={() => setParam('clientId', null)}
                        >
                          Todos os clientes
                        </DropdownMenuItem>
                        {uniqueClients.map(client => (
                          <DropdownMenuItem
                            key={client.id}
                            onClick={() => setParam('clientId', client.id)}
                          >
                            {client.name}
                          </DropdownMenuItem>
                        ))}
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <LoadingSpinner />
            ) : filteredFeedbacks.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[250px]">
                        <Button
                          variant="ghost"
                          className="flex items-center p-0 hover:bg-transparent"
                          onClick={() => handleSort('name')}
                        >
                          Feature
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead>
                        {isStudent ? 'Profissional' : 'Cliente'}
                      </TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          className="flex items-center p-0 hover:bg-transparent"
                          onClick={() => handleSort('updatedAt')}
                        >
                          Data
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFeedbacks.map(feature => (
                      <TableRow
                        key={feature.id}
                        className="cursor-pointer hover:bg-muted/50"
                      >
                        <TableCell
                          className="font-medium"
                          onClick={() => navigate(`/feedback/${feature.id}`)}
                        >
                          <div className="flex items-center">
                            <MessageSquare className="h-4 w-4 text-blue-500 mr-2" />
                            <span className="truncate max-w-[200px]">
                              {feature.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell
                          onClick={() => navigate(`/feedback/${feature.id}`)}
                        >
                          <div className="flex items-center">
                            <Avatar className="h-8 w-8 mr-2">
                              <AvatarImage
                                src={
                                  isStudent
                                    ? feature.professional?.imageUrl
                                    : feature.client?.imageUrl
                                }
                                alt={
                                  isStudent
                                    ? feature.professional?.name
                                    : feature.client?.name
                                }
                              />
                              <AvatarFallback>
                                {isStudent
                                  ? feature.professional?.name?.charAt(0) || 'P'
                                  : feature.client?.name?.charAt(0) || 'C'}
                              </AvatarFallback>
                            </Avatar>
                            <span>
                              {isStudent
                                ? feature.professional?.name
                                : feature.client?.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell
                          onClick={() => navigate(`/feedback/${feature.id}`)}
                        >
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                            {formatDate(feature.updatedAt)}
                          </div>
                        </TableCell>
                        <TableCell
                          onClick={() => navigate(`/feedback/${feature.id}`)}
                        >
                          {getFeatureTypeBadge(feature)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                navigate(`/feedback/${feature.id}`)
                              }
                            >
                              Ver
                            </Button>
                            {feature.linkToResolve && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={e => {
                                  e.stopPropagation()
                                  window.open(
                                    feature.linkToResolve ?? undefined,
                                    '_blank'
                                  )
                                }}
                              >
                                <ExternalLink className="h-3 w-3 mr-1" />
                                Link
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageSquare className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
                <h3 className="text-lg font-medium">
                  Nenhum feedback encontrado
                </h3>
                <p className="text-muted-foreground mt-1">
                  {searchTerm || filterType || filterClientId
                    ? 'Tente ajustar seus filtros de busca'
                    : isStudent
                      ? 'Você ainda não recebeu nenhum feedback'
                      : 'Você ainda não enviou nenhum feedback'}
                </p>
                {!isStudent && (
                  <Button
                    onClick={() => navigate('/feedback/create')}
                    className="mt-4"
                  >
                    Criar Novo Feedback
                    <PlusCircle className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </ContainerContent>
    </>
  )
}
