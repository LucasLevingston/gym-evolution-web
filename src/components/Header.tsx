'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useNavigate } from '@/hooks/use-navigate'
import useUser from '@/hooks/user-hooks'
import { checkIsProfessional } from '@/lib/utils/checkIsProfessional'
import { AvatarFallback } from '@radix-ui/react-avatar'
import {
  AmpersandIcon,
  BarChart,
  DollarSign,
  Dumbbell,
  Home,
  LayoutDashboardIcon,
  LogOut,
  Settings,
  Star,
  User,
  Utensils,
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import logoDivision from '../assets/logo.png'
import { NotificationDropdown } from './notifications/NotificationDropdown'
import { ModeToggle } from './toggle/ModeToggle'
import { Avatar, AvatarImage } from './ui/avatar'

export default function Header() {
  const { logout, user } = useUser()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.warning('Logged out of the account.')
    setTimeout(() => {
      navigate('/login')
    }, 2000)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <img
            src={
              typeof logoDivision === 'string'
                ? logoDivision
                : (logoDivision as { src: string }).src
            }
            alt="GymEvolution Logo"
            width={40}
            height={40}
          />
          <span className="font-saira-stencil text-xl font-bold">
            GymEvolution
          </span>
        </Link>

        <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
          <Link href="/" className="transition-colors hover:text-foreground/80">
            Home
          </Link>
          {user && (
            <>
              <Link
                href="/training"
                className="transition-colors hover:text-foreground/80"
              >
                Workout Week
              </Link>

              <Link
                href="/progress"
                className="transition-colors hover:text-foreground/80"
              >
                Progress
              </Link>
              <Link
                href="/diet"
                className="transition-colors hover:text-foreground/80"
              >
                Diet
              </Link>
              <Link
                href="/professional/list"
                className="transition-colors hover:text-foreground/80"
              >
                Professionals
              </Link>
              <Link
                href="/subscription"
                className="transition-colors hover:text-foreground/80 flex items-center gap-1 text-sm"
              >
                Plans <Star className="w-4" />
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center space-x-4">
          <ModeToggle />

          {user ? (
            <>
              <NotificationDropdown />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-12 w-12 rounded-full"
                  >
                    <Avatar className="h-8 w-8 flex items-center justify-center">
                      <AvatarImage
                        src={user.imageUrl}
                        className="w-full h-full object-cover"
                      />
                      <AvatarFallback className="w-full h-full flex items-center justify-center">
                        <User className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.name}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                      <Link
                        href="/profile"
                        className="flex cursor-pointer items-center"
                      >
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        href="/"
                        className="flex cursor-pointer items-center"
                      >
                        <Home className="mr-2 h-4 w-4" />
                        <span>Home</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        href="/training"
                        className="flex cursor-pointer items-center"
                      >
                        <Dumbbell className="mr-2 h-4 w-4" />
                        <span>Workout Week</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        href="/diet"
                        className="flex cursor-pointer items-center"
                      >
                        <Utensils className="mr-2 h-4 w-4" />
                        <span>Diet</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        href="/progress"
                        className="flex cursor-pointer items-center"
                      >
                        <BarChart className="mr-2 h-4 w-4" />
                        <span>Progress</span>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />

                  {user.role === 'STUDENT' && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link
                          href="/purchases"
                          className="flex cursor-pointer items-center"
                        >
                          <DollarSign className="mr-2 h-4 w-4" />
                          <span>Purchases</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}

                  {user.role === 'ADMIN' && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link
                          href="/admin"
                          className="flex cursor-pointer items-center"
                        >
                          <AmpersandIcon className="mr-2 h-4 w-4" />
                          <span>Admin</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  {checkIsProfessional(user) && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link
                          href="/professional/professional-dashboard"
                          className="flex cursor-pointer items-center"
                        >
                          <LayoutDashboardIcon className="mr-2 h-4 w-4" />
                          <span>Professional Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem asChild>
                    <Link
                      href="/settings/my-informations"
                      className="flex cursor-pointer items-center"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex cursor-pointer items-center"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex cursor-pointer items-center space-x-2">
              <Button asChild variant="ghost">
                <Link href="/login">Log In</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Sign Up</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
