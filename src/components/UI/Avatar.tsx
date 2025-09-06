import styled from 'styled-components'

const Img = styled.img`
  width: 36px; height: 36px; border-radius: 999px; object-fit: cover; display: block;
  background: #f1f5f9; border: 1px solid var(--border);
`

export default function Avatar({ src, alt }: { src?: string; alt?: string }) {
  return <Img src={src || 'https://via.placeholder.com/72'} alt={alt || 'avatar'} />
}
