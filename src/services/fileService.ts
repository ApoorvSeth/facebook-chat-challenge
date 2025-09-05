import type { AttachmentsState } from '@/types/attachment.types'
import { fetchJSON } from './storageService'

export const uploadFiles = async (files: File[], userId: string) => {
  const form = new FormData()
  for (const f of files) form.append('files', f)
  form.append('userId', userId)
  const res = await fetch('http://localhost:4000/api/upload', { method: 'POST', body: form })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<{ ok: boolean; attachments: any[] }>
}

// (If needed, an endpoint to get all attachments)
export const getAttachments = () => fetchJSON<AttachmentsState>('/api/attachments')
