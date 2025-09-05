import { create } from 'zustand'
import type { Comment, CommentsState } from '@/types/comment.types'

type Actions = {
  load: (data: CommentsState) => void
  upsert: (c: Comment) => void
  patch: (id: string, patch: Partial<Comment>) => void
  remove: (id: string) => void
}

export const useComments = create<CommentsState & Actions>((set) => ({
  comments: {},
  metadata: { totalComments: 0, lastUpdated: new Date(0).toISOString() },
  load: (data) => set(() => data),
  upsert: (c) => set((s) => {
    const exists = !!s.comments[c.id]
    const next = { ...s.comments, [c.id]: c }
    return {
      comments: next,
      metadata: {
        totalComments: Object.keys(next).length,
        lastUpdated: new Date().toISOString()
      }
    }
  }),
  patch: (id, patch) => set((s) => {
    const cur = s.comments[id]; if (!cur) return s
    const next = { ...s.comments, [id]: { ...cur, ...patch } }
    return { comments: next, metadata: { ...s.metadata, lastUpdated: new Date().toISOString() } }
  }),
  remove: (id) => set((s) => {
    const next = { ...s.comments }; delete next[id]
    return {
      comments: next,
      metadata: { totalComments: Object.keys(next).length, lastUpdated: new Date().toISOString() }
    }
  }),
}))
