'use client'

import { useRouter } from 'next/navigation'

type NavigateFn = (to: string | number, options?: { replace?: boolean }) => void

export function useNavigate(): NavigateFn {
  const router = useRouter()
  return (to, options) => {
    if (typeof to === 'number') {
      if (to === -1) router.back()
      return
    }
    if (options?.replace) {
      router.replace(to)
    } else {
      router.push(to)
    }
  }
}
