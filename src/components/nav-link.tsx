'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps } from 'react'

interface NavLinkProps
  extends Omit<ComponentProps<typeof Link>, 'href' | 'className'> {
  to: string
  className?: string | ((props: { isActive: boolean }) => string)
  end?: boolean
}

export function NavLink({
  to,
  className,
  end,
  children,
  ...props
}: NavLinkProps) {
  const pathname = usePathname()
  const isActive = end
    ? pathname === to
    : pathname === to || pathname.startsWith(`${to}/`)

  const resolvedClassName =
    typeof className === 'function' ? className({ isActive }) : className

  return (
    <Link href={to} className={resolvedClassName} {...props}>
      {children}
    </Link>
  )
}
