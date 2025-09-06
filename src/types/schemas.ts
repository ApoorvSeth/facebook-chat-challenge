import { z } from 'zod'

export const commentSchema = z.object({
  id: z.string(),
  parentId: z.string().nullable(),
  authorId: z.string(),
  content: z.string().min(1).max(2000),
  timestamp: z.string().datetime(),
  attachments: z.array(z.string()),
  reactions: z.record(z.string(), z.array(z.string())).default({}),
  mentions: z.array(z.string()).default([]),
  isEdited: z.boolean(),
  editedAt: z.string().datetime().nullable(),
  replies: z.array(z.string()).default([]),
})
export type CommentZ = z.infer<typeof commentSchema>

export const attachmentSchema = z.object({
  id: z.string(),
  filename: z.string(),
  originalName: z.string(),
  path: z.string(),
  type: z.string(),
  size: z.number().nonnegative(),
  uploadedBy: z.string(),
  uploadedAt: z.string().datetime(),
  metadata: z.record(z.any()).optional(),
})

export const userSchema = z.object({
  id: z.string(),
  username: z.string(),
  displayName: z.string(),
  avatar: z.string().optional(),
  isOnline: z.boolean(),
  lastSeen: z.string().datetime(),
})
