'use client'

import { cn } from '@/lib/utils'
import { forwardRef } from 'react'
import { Input } from './input'

export const CustomInput = forwardRef<
  HTMLInputElement,
  React.ComponentProps<typeof Input>
>(({ className, ...props }, ref) => {
  return <Input ref={ref} className={cn('w-full', className)} {...props} />
})

CustomInput.displayName = 'CustomInput'
