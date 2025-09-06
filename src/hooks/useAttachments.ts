import { create } from 'zustand'
import type { Attachment, AttachmentsState } from '@/types/attachment.types'

type Actions = {
  load: (s: AttachmentsState) => void
  upsertMany: (items: Attachment[]) => void
  getById: (id: string) => Attachment | undefined
}

export const useAttachments = create<AttachmentsState & Actions>((set, get) => ({
  attachments: {},
  load: (s) => set(() => s),
  upsertMany: (items) => set((state) => {
    const next = { ...state.attachments }
    for (const a of items) next[a.id] = a
    return { attachments: next }
  }),
  getById: (id) => get().attachments[id],
}))
