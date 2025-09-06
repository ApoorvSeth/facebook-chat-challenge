import { useComments } from '@/hooks/useComments'
import { patchComment } from '@/services/commentService'
import { CURRENT_USER_ID } from '@/utils/currentUser'

type Reactions = Record<string, string[]>

export function useEmojiReactions() {
  const get = useComments.getState
  const patchLocal = useComments((s) => s.patch)

  const userReaction = (commentId: string, userId = CURRENT_USER_ID): string | undefined => {
    const c = get().comments[commentId]
    if (!c) return undefined
    for (const [emo, arr] of Object.entries(c.reactions || {})) {
      if (arr?.includes(userId)) return emo
    }
    return undefined
  }

  const hasReacted = (commentId: string, emoji: string, userId = CURRENT_USER_ID) => {
    const c = get().comments[commentId]
    return !!c?.reactions?.[emoji]?.includes(userId)
  }

  const toggle = async (commentId: string, emoji: string, userId = CURRENT_USER_ID) => {
    const c = get().comments[commentId]
    if (!c) return

    const reactions: Reactions = { ...(c.reactions || {}) }
    const current = userReaction(commentId, userId)

    if (current === emoji) {
      // toggle OFF
      const set = new Set(reactions[emoji] || [])
      set.delete(userId)
      if (set.size) reactions[emoji] = Array.from(set)
      else delete reactions[emoji]
    } else {
      // remove from previous (if any)
      if (current) {
        const prev = new Set(reactions[current] || [])
        prev.delete(userId)
        if (prev.size) reactions[current] = Array.from(prev)
        else delete reactions[current]
      }
      // add to new emoji
      const next = new Set(reactions[emoji] || [])
      next.add(userId)
      reactions[emoji] = Array.from(next)
    }

    // optimistic update
    patchLocal(commentId, { reactions })
    try {
      await patchComment(commentId, { reactions })
    } catch (e) {
      console.warn('Failed to persist reactions', e)
      // (optional) re-fetch or show a toast; keeping optimistic state is fine for this challenge
    }
  }

  return { toggle, hasReacted, userReaction }
}
