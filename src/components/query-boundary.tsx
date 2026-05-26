'use client'

import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { type ReactNode, Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { CustomButton } from './ui/custom-button'

interface QueryBoundaryProps {
  children: ReactNode
  loadingFallback?: ReactNode
  errorFallback?: ReactNode
}

function DefaultError({
  error,
  resetErrorBoundary,
}: { error: unknown; resetErrorBoundary: () => void }) {
  const err = error instanceof Error ? error : new Error(String(error))
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="text-destructive text-sm">
        {err.message || 'Erro ao carregar dados'}
      </p>
      <CustomButton variant="outline" size="sm" onClick={resetErrorBoundary}>
        Tentar novamente
      </CustomButton>
    </div>
  )
}

function DefaultLoading() {
  return (
    <div className="flex items-center justify-center p-8">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  )
}

export function QueryBoundary({
  children,
  loadingFallback,
  errorFallback,
}: QueryBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallbackRender={
            errorFallback ? () => <>{errorFallback}</> : DefaultError
          }
        >
          <Suspense fallback={loadingFallback ?? <DefaultLoading />}>
            {children}
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}
