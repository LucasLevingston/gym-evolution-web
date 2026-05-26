'use client'

import { useUserStore } from '@/store/user-store'
import { useEffect } from 'react'

export function StoreHydration() {
  useEffect(() => {
    useUserStore.persist.rehydrate()
  }, [])
  return null
}
