export interface AttachmentMeta {
    width?: number | null
    height?: number | null
    thumbnail?: string | null
  }
  
  export interface Attachment {
    id: string
    filename: string
    originalName: string
    path: string
    type: string
    size: number
    uploadedBy: string
    uploadedAt: string
    metadata: AttachmentMeta | Record<string, unknown>
  }
  
  export interface AttachmentsState {
    attachments: Record<string, Attachment>
  }
  