import type { Comment, CommentsState } from '@/types/comment.types'
import { fetchJSON, postJSON, patchJSON, del } from './storageService'

export const getComments = () => fetchJSON<CommentsState>('/api/comments')
export const createComment = (comment: Comment) => postJSON<{ok: boolean; comment: Comment}>('/api/comments', { comment })
export const patchComment = (id: string, patch: Partial<Comment>) => patchJSON('/api/comments/' + id, { patch })
export const deleteComment = (id: string) => del('/api/comments/' + id)
