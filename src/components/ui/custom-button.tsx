'use client'

import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import { Button, type ButtonProps } from './button'

interface CustomButtonProps extends ButtonProps {
  loading?: boolean
}

export function CustomButton({
  loading,
  disabled,
  children,
  className,
  ...props
}: CustomButtonProps) {
  return (
    <Button disabled={loading || disabled} className={cn(className)} {...props}>
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </Button>
  )
}
