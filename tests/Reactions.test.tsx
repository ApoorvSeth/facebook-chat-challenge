import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import Comment from '@/components/Chat/Comment'
import { useComments } from '@/hooks/useComments'

describe('Reactions render', () => {
  it('shows reaction pills when present', () => {
    useComments.setState({
      comments: {
        c1: {
          id: 'c1', parentId: null, authorId: 'u1', content: 'x', timestamp: new Date().toISOString(),
          attachments: [], reactions: { '👍': ['u1'] }, mentions: [], isEdited: false, editedAt: null, replies: []
        }
      }
    })
    const { getByText } = render(<Comment comment={useComments.getState().comments.c1} />)
    expect(getByText(/👍 1/)).toBeInTheDocument()
  })
})
