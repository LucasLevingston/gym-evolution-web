'use client'

import { cn } from '@/lib/utils'
import { forwardRef } from 'react'
import { Input, type InputProps } from './input'

export const CustomInput = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return <Input ref={ref} className={cn('w-full', className)} {...props} />
  }
)

CustomInput.displayName = 'CustomInput'
