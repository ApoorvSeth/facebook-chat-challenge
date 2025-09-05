import styled from 'styled-components'

const Box = styled.div`
  max-width: 720px;
  margin: 24px auto;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
`

export default function ChatContainer() {
  return <Box>Chat goes here…</Box>
}
