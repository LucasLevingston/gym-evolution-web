import { env } from '@/env'
import { HistoryType } from '@/types/userType'
import axios from 'axios'
import { useState } from 'react'
import useUser from './user-hooks'

export const useHistory = () => {
  const [history, setHistory] = useState<HistoryType[]>([])
  const { token } = useUser()

  const baseUrl = `${env.VITE_API_URL}/history`

  const getHistory = async () => {
    try {
      const response = await axios.get(`${baseUrl}/`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setHistory(response.data)

      return response.data
    } catch (error) {
      console.error('Error fetching history:', error)
      return []
    }
  }

  return {
    history,
    getHistory,
  }
}
