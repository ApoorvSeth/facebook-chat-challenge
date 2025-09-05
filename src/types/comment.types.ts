export type ReactionMap = Record<string, string[]> // emoji -> userIds

export interface Comment {
  id: string
  parentId: string | null
  authorId: string
  content: string // markdown + @mentions plaintext; we'll render mentions
  timestamp: string
  attachments: string[]
  reactions: ReactionMap
  mentions: string[]
  isEdited: boolean
  editedAt: string | null
  replies: string[]
}

export interface CommentsState {
  comments: Record<string, Comment>
  metadata: { totalComments: number; lastUpdated: string }
}
