import { fetchJSON } from './storageService'
import type { Notification } from '@/hooks/useNotifications'

export const getNotifications = () =>
  fetchJSON<{ notifications: Notification[] }>('/api/notifications')

export const pushNotifications = async (items: Notification[]) => {
  const res = await fetch('http://localhost:4000/api/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notifications: items }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
