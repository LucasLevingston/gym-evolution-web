'use client'

import {
  ContainerContent,
  ContainerHeader,
  ContainerRoot,
  ContainerTitle,
} from '@/components/Container'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  type SubscriptionPlan,
  useCreateSubscriptionPlan,
  useDeleteSubscriptionPlan,
  useSubscriptionPlans,
  useUpdateSubscriptionPlan,
} from '@/hooks/use-subscription-plans'
import { useToast } from '@/hooks/use-toast'
import { Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'

interface PlanFormData {
  name: string
  description: string
  price: string
  interval: 'month' | 'year'
  features: string
}

const emptyForm: PlanFormData = {
  name: '',
  description: '',
  price: '',
  interval: 'month',
  features: '',
}

export default function SubscriptionPlanManagement() {
  const { data: plans, isLoading, error } = useSubscriptionPlans()
  const createPlan = useCreateSubscriptionPlan()
  const updatePlan = useUpdateSubscriptionPlan()
  const deletePlan = useDeleteSubscriptionPlan()
  const { toast } = useToast()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null)
  const [deleting, setDeleting] = useState<SubscriptionPlan | null>(null)
  const [form, setForm] = useState<PlanFormData>(emptyForm)

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  function openEdit(plan: SubscriptionPlan) {
    setEditing(plan)
    setForm({
      name: plan.name,
      description: plan.description,
      price: plan.price.toString(),
      interval: plan.interval,
      features: plan.features.join('\n'),
    })
    setDialogOpen(true)
  }

  function openDelete(plan: SubscriptionPlan) {
    setDeleting(plan)
    setDeleteDialogOpen(true)
  }

  async function handleSubmit() {
    const price = Number.parseFloat(form.price)
    if (
      !form.name ||
      !form.description ||
      Number.isNaN(price) ||
      price <= 0 ||
      !form.features
    ) {
      toast({
        title: 'Validation error',
        description: 'Fill all fields correctly.',
        variant: 'destructive',
      })
      return
    }

    const features = form.features
      .split('\n')
      .map(f => f.trim())
      .filter(Boolean)
    const payload = {
      name: form.name,
      description: form.description,
      price,
      interval: form.interval,
      features,
    }

    try {
      if (editing) {
        await updatePlan.mutateAsync({ id: editing.id, ...payload })
        toast({
          title: 'Plan updated',
          description: `${form.name} was updated.`,
        })
      } else {
        await createPlan.mutateAsync(payload)
        toast({
          title: 'Plan created',
          description: `${form.name} was created.`,
        })
      }
      setDialogOpen(false)
    } catch {
      toast({
        title: 'Error',
        description: 'Something went wrong.',
        variant: 'destructive',
      })
    }
  }

  async function handleDelete() {
    if (!deleting) return
    try {
      await deletePlan.mutateAsync(deleting.id)
      toast({
        title: 'Plan deactivated',
        description: `${deleting.name} was deactivated.`,
      })
      setDeleteDialogOpen(false)
    } catch {
      toast({
        title: 'Error',
        description: 'Something went wrong.',
        variant: 'destructive',
      })
    }
  }

  const isSaving = createPlan.isPending || updatePlan.isPending

  return (
    <ContainerRoot>
      <ContainerHeader>
        <ContainerTitle>Subscription Plans</ContainerTitle>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          New Plan
        </Button>
      </ContainerHeader>

      <ContainerContent>
        {isLoading && (
          <div className="flex justify-center py-20">
            <LoadingSpinner />
          </div>
        )}

        {error && (
          <p className="text-center text-destructive py-10">
            Failed to load plans.
          </p>
        )}

        {!isLoading && !error && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(plans ?? []).length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-10">
                No plans yet. Create one!
              </p>
            )}
            {(plans ?? []).map(plan => (
              <Card key={plan.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                      <CardDescription>{plan.description}</CardDescription>
                    </div>
                    <Badge variant="outline">
                      ${plan.price}/{plan.interval}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1 mb-4">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(plan)}
                    >
                      <Pencil className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => openDelete(plan)}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Deactivate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ContainerContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Plan' : 'Create Plan'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Input
                value={form.description}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Price ($)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={e => setForm({ ...form, price: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Interval</Label>
                <Select
                  value={form.interval}
                  onValueChange={v =>
                    setForm({ ...form, interval: v as 'month' | 'year' })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Monthly</SelectItem>
                    <SelectItem value="year">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Features (one per line)</Label>
              <textarea
                className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y"
                value={form.features}
                onChange={e => setForm({ ...form, features: e.target.value })}
                placeholder="Unlimited clients&#10;Advanced analytics&#10;Priority support"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isSaving}>
              {isSaving ? 'Saving...' : editing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Deactivate Plan</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Deactivate <strong>{deleting?.name}</strong>? It will no longer
            appear to users.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deletePlan.isPending}
            >
              {deletePlan.isPending ? 'Deactivating...' : 'Deactivate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ContainerRoot>
  )
}
