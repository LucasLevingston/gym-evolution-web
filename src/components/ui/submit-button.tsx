'use client'

import { Loader2 } from 'lucide-react'
import { Button, type ButtonProps } from './button'

interface SubmitButtonProps extends Omit<ButtonProps, 'type'> {
  loading?: boolean
  label?: string
}

export function SubmitButton({
  loading,
  label = 'Salvar',
  disabled,
  ...props
}: SubmitButtonProps) {
  return (
    <Button type="submit" disabled={loading || disabled} {...props}>
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {label}
    </Button>
  )
}
