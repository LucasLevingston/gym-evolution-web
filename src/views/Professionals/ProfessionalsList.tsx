'use client'

import type React from 'react'

import {
  ArrowUpRight,
  ChevronDown,
  Filter,
  MapPin,
  Search,
  Star,
  UserRound,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

import {
  ContainerContent,
  ContainerHeader,
  ContainerTitle,
} from '@/components/Container'
import LoadingSpinner from '@/components/LoadingSpinner'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useProfessionals } from '@/hooks/professional-hooks'
import useUser from '@/hooks/user-hooks'
import { calculateAverageRating } from '@/lib/utils/calculateAverageRating'

export default function ProfessionalsList() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { user } = useUser()

  // ---------------------------------------------------------------------------
  // Read filter state from URL
  // ---------------------------------------------------------------------------
  const searchTerm = searchParams.get('q') ?? ''
  const selectedRoles = searchParams.get('roles')
    ? searchParams.get('roles')!.split(',').filter(Boolean)
    : []
  const selectedSpecialties = searchParams.get('specialties')
    ? searchParams.get('specialties')!.split(',').filter(Boolean)
    : []
  const selectedLocations = searchParams.get('locations')
    ? searchParams.get('locations')!.split(',').filter(Boolean)
    : []
  const remoteParam = searchParams.get('remote')
  const isRemoteOnly: boolean | null =
    remoteParam === 'true' ? true : remoteParam === 'false' ? false : null

  // ---------------------------------------------------------------------------
  // URL update helpers
  // ---------------------------------------------------------------------------
  const setParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [router, pathname, searchParams]
  )

  const setSearchTerm = (val: string) => setParam('q', val || null)

  const toggleArrayParam = (key: string, current: string[], value: string) => {
    const next = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value]
    setParam(key, next.length ? next.join(',') : null)
  }

  const resetFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('roles')
    params.delete('specialties')
    params.delete('locations')
    params.delete('remote')
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  // ---------------------------------------------------------------------------
  // Data
  // ---------------------------------------------------------------------------
  const { data: professionals = [], isPending: loading } = useProfessionals()

  // Extract unique filter options from data
  const allSpecialties = new Set<string>()
  const allRoles = new Set<string>()
  const allLocations = new Set<string>()

  professionals.forEach(p => {
    if (p.role)
      allRoles.add(
        p.role === 'NUTRITIONIST' ? 'Nutritionist' : 'Personal Trainer'
      )
    if (p.location && p.location !== 'Remote') allLocations.add(p.location)
    if (Array.isArray(p.specialties))
      p.specialties.forEach(s => allSpecialties.add(s))
    if (p.specialty) allSpecialties.add(p.specialty)
  })

  const specialtyOptions = Array.from(allSpecialties).sort()
  const roleOptions = Array.from(allRoles).sort()
  const locationOptions = Array.from(allLocations).sort()

  const activeFilterCount =
    selectedSpecialties.length +
    selectedRoles.length +
    selectedLocations.length +
    (isRemoteOnly !== null ? 1 : 0)

  // ---------------------------------------------------------------------------
  // Client-side filtering (data already cached by TanStack)
  // ---------------------------------------------------------------------------
  const filteredProfessionals = professionals.filter(p => {
    const searchableText = [p.name, p.specialty, ...(p.specialties || [])]
      .join(' ')
      .toLowerCase()
    const matchesSearch = searchableText.includes(searchTerm.toLowerCase())

    const matchesSpecialties =
      selectedSpecialties.length === 0 ||
      selectedSpecialties.some(
        spec =>
          p.specialty === spec ||
          (Array.isArray(p.specialties) && p.specialties.includes(spec))
      )

    const professionalRole =
      p.role === 'NUTRITIONIST' ? 'Nutritionist' : 'Personal Trainer'
    const matchesRoles =
      selectedRoles.length === 0 || selectedRoles.includes(professionalRole)

    const matchesLocations =
      selectedLocations.length === 0 ||
      (p.location && selectedLocations.includes(p.location))

    const matchesRemote =
      isRemoteOnly === null ||
      (isRemoteOnly === true && p.location === 'Remote') ||
      (isRemoteOnly === false && p.location !== 'Remote')

    return (
      matchesSearch &&
      matchesSpecialties &&
      matchesRoles &&
      matchesLocations &&
      matchesRemote
    )
  })

  return (
    <>
      <ContainerHeader>
        <ContainerTitle>Our Professional Team</ContainerTitle>
      </ContainerHeader>
      <ContainerContent>
        <section className="mb-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search professionals..."
                className="pl-10"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    Filters
                    {activeFilterCount > 0 && (
                      <Badge className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center">
                        {activeFilterCount}
                      </Badge>
                    )}
                    <ChevronDown className="h-4 w-4 ml-1" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Filters</h4>
                      {activeFilterCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={resetFilters}
                          className="h-8 text-xs"
                        >
                          Reset all
                        </Button>
                      )}
                    </div>

                    <Accordion type="multiple" className="w-full">
                      <AccordionItem value="role">
                        <AccordionTrigger className="py-2">
                          Professional Type
                          {selectedRoles.length > 0 && (
                            <Badge variant="secondary" className="ml-auto mr-2">
                              {selectedRoles.length}
                            </Badge>
                          )}
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pt-1">
                            {roleOptions.map(role => (
                              <div
                                key={role}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox
                                  id={`role-${role}`}
                                  checked={selectedRoles.includes(role)}
                                  onCheckedChange={() =>
                                    toggleArrayParam(
                                      'roles',
                                      selectedRoles,
                                      role
                                    )
                                  }
                                />
                                <Label
                                  htmlFor={`role-${role}`}
                                  className="flex-1 cursor-pointer"
                                >
                                  {role}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="location">
                        <AccordionTrigger className="py-2">
                          Location
                          {(selectedLocations.length > 0 ||
                            isRemoteOnly !== null) && (
                            <Badge variant="secondary" className="ml-auto mr-2">
                              {selectedLocations.length +
                                (isRemoteOnly !== null ? 1 : 0)}
                            </Badge>
                          )}
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pt-1">
                            <div className="flex items-center space-x-2 pb-2 border-b">
                              <Checkbox
                                id="remote-only"
                                checked={isRemoteOnly === true}
                                onCheckedChange={checked => {
                                  if (checked === true) {
                                    setParam('remote', 'true')
                                    setParam('locations', null)
                                  } else {
                                    setParam('remote', null)
                                  }
                                }}
                              />
                              <Label
                                htmlFor="remote-only"
                                className="flex-1 cursor-pointer"
                              >
                                Remote Only
                              </Label>
                            </div>

                            <div className="flex items-center space-x-2 pb-2 border-b">
                              <Checkbox
                                id="in-person-only"
                                checked={isRemoteOnly === false}
                                onCheckedChange={checked => {
                                  setParam(
                                    'remote',
                                    checked === true ? 'false' : null
                                  )
                                }}
                              />
                              <Label
                                htmlFor="in-person-only"
                                className="flex-1 cursor-pointer"
                              >
                                In-Person Only
                              </Label>
                            </div>

                            {isRemoteOnly !== true &&
                              locationOptions.map(location => (
                                <div
                                  key={location}
                                  className="flex items-center space-x-2"
                                >
                                  <Checkbox
                                    id={`location-${location}`}
                                    checked={selectedLocations.includes(
                                      location
                                    )}
                                    onCheckedChange={() =>
                                      toggleArrayParam(
                                        'locations',
                                        selectedLocations,
                                        location
                                      )
                                    }
                                    disabled={isRemoteOnly ?? undefined}
                                  />
                                  <Label
                                    htmlFor={`location-${location}`}
                                    className={`flex-1 cursor-pointer ${isRemoteOnly ? 'text-muted-foreground' : ''}`}
                                  >
                                    {location}
                                  </Label>
                                </div>
                              ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="specialties">
                        <AccordionTrigger className="py-2">
                          Specialties
                          {selectedSpecialties.length > 0 && (
                            <Badge variant="secondary" className="ml-auto mr-2">
                              {selectedSpecialties.length}
                            </Badge>
                          )}
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pt-1 max-h-[200px] overflow-y-auto pr-2">
                            {specialtyOptions.map(specialty => (
                              <div
                                key={specialty}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox
                                  id={`specialty-${specialty}`}
                                  checked={selectedSpecialties.includes(
                                    specialty
                                  )}
                                  onCheckedChange={() =>
                                    toggleArrayParam(
                                      'specialties',
                                      selectedSpecialties,
                                      specialty
                                    )
                                  }
                                />
                                <Label
                                  htmlFor={`specialty-${specialty}`}
                                  className="flex-1 cursor-pointer"
                                >
                                  {specialty}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {selectedRoles.map(role => (
                <Badge
                  key={`role-${role}`}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {role}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() =>
                      toggleArrayParam('roles', selectedRoles, role)
                    }
                  />
                </Badge>
              ))}

              {isRemoteOnly === true && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Remote Only
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => setParam('remote', null)}
                  />
                </Badge>
              )}

              {isRemoteOnly === false && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  In-Person Only
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => setParam('remote', null)}
                  />
                </Badge>
              )}

              {selectedLocations.map(location => (
                <Badge
                  key={`location-${location}`}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {location}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() =>
                      toggleArrayParam('locations', selectedLocations, location)
                    }
                  />
                </Badge>
              ))}

              {selectedSpecialties.map(specialty => (
                <Badge
                  key={`specialty-${specialty}`}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {specialty}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() =>
                      toggleArrayParam(
                        'specialties',
                        selectedSpecialties,
                        specialty
                      )
                    }
                  />
                </Badge>
              ))}

              {activeFilterCount > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="h-8 text-xs"
                >
                  Clear all
                </Button>
              )}
            </div>
          )}
        </section>

        {loading ? (
          <LoadingSpinner />
        ) : filteredProfessionals.length === 0 ? (
          <div className="rounded-lg bg-primary/5 p-8 text-center">
            <h3 className="mb-2 text-xl font-semibold">
              No professionals found
            </h3>
            <p className="text-muted-foreground">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProfessionals.map(professional => (
              <Card
                key={professional.id}
                className="overflow-hidden transition-all hover:shadow-md"
              >
                <div className="aspect-video bg-muted relative">
                  {professional.imageUrl ? (
                    <img
                      src={professional.imageUrl || '/placeholder.svg'}
                      alt={professional.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-primary/10">
                      <UserRound className="h-16 w-16 text-primary/50" />
                    </div>
                  )}
                  {professional.available && (
                    <Badge className="absolute top-3 right-3 bg-green-500 hover:bg-green-600">
                      Available
                    </Badge>
                  )}
                </div>
                <CardContent className="p-6">
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-semibold">
                        {professional.name}
                      </h3>
                      <p className="text-muted-foreground">
                        {professional.role === 'NUTRITIONIST'
                          ? 'Nutritionist'
                          : 'Personal Trainer'}
                      </p>
                    </div>
                    <div className="flex items-center">
                      <Star className="mr-1 h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">
                        {professional.reviews && professional.reviews.length > 0
                          ? calculateAverageRating(
                              professional.reviews
                            ).toFixed(1)
                          : '0.0'}
                      </span>
                      <span className="ml-1 text-sm text-muted-foreground">
                        ({professional.reviews?.length || 0}{' '}
                        {professional.reviews?.length === 1
                          ? 'review'
                          : 'reviews'}
                        )
                      </span>
                    </div>
                  </div>

                  <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{professional.location || 'Remote'}</span>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground">
                      {professional.experience} years of experience
                    </p>
                  </div>

                  <div className="mb-6 flex flex-wrap gap-2">
                    {professional.specialties?.map((spec, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className={`bg-primary/5 ${selectedSpecialties.includes(spec) ? 'border-primary text-primary' : ''}`}
                      >
                        {spec}
                      </Badge>
                    ))}
                  </div>

                  <Button asChild className="w-full">
                    <Link href={`/professional/${professional.id}`}>
                      View Profile
                      <ArrowUpRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </section>
        )}

        {user && user.approvalStatus === 'NOTSOLICITED' && (
          <section className="mt-16 rounded-lg bg-primary/10 p-8 text-center">
            <h2 className="mb-4 text-3xl font-bold text-primary">
              Join Our Professional Team
            </h2>
            <p className="mx-auto mb-6 max-w-2xl text-lg text-muted-foreground">
              Are you a fitness professional looking to expand your client base?
              Join our platform and connect with motivated clients.
            </p>
            <Button asChild size="lg">
              <Link href="/professional/register">Apply as a Professional</Link>
            </Button>
          </section>
        )}
      </ContainerContent>
    </>
  )
}
