import { useMemo } from 'react'
import styled from 'styled-components'
import { useComments } from '@/hooks/useComments'
import Comment from './Comment'

const Wrap = styled.div` display: flex; flex-direction: column; gap: 6px; `

export default function CommentList() {
  const comments = useComments((s) => s.comments)
  const roots = useMemo(() =>
    Object.values(comments)
      .filter((c) => c.parentId === null)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  , [comments])

  return (
    <Wrap>
      {roots.map((c) => <Comment key={c.id} comment={c} />)}
    </Wrap>
  )
}
