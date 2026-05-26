'use client'

import { cn } from '@/lib/utils'
import { type ReactNode } from 'react'
import {
  type FieldPath,
  type FieldValues,
  useFormContext,
} from 'react-hook-form'
import { CustomInput } from './custom-input'
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
  FormField as ShadcnFormField,
} from './form'

interface CustomFormFieldProps<T extends FieldValues> {
  name: FieldPath<T>
  label?: string
  placeholder?: string
  type?: React.HTMLInputTypeAttribute
  className?: string
  children?: (
    field: ReturnType<ReturnType<typeof useFormContext>['register']>
  ) => ReactNode
  disabled?: boolean
}

export function CustomFormField<T extends FieldValues>({
  name,
  label,
  placeholder,
  type = 'text',
  className,
  children,
  disabled,
}: CustomFormFieldProps<T>) {
  const form = useFormContext<T>()

  return (
    <ShadcnFormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn('space-y-1', className)}>
          {label && <FormLabel>{label}</FormLabel>}
          <FormControl>
            {children ? (
              children(
                field as unknown as ReturnType<
                  ReturnType<typeof useFormContext>['register']
                >
              )
            ) : (
              <CustomInput
                {...field}
                type={type}
                placeholder={placeholder}
                disabled={disabled}
              />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
