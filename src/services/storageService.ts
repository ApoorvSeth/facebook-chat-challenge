const API = (path: string) => `http://localhost:4000${path}`

export const fetchJSON = async <T>(path: string): Promise<T> => {
  const res = await fetch(API(path))
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export const postJSON = async <T>(path: string, body: unknown): Promise<T> => {
  const res = await fetch(API(path), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export const patchJSON = async <T>(path: string, body: unknown): Promise<T> => {
  const res = await fetch(API(path), {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export const del = async (path: string): Promise<void> => {
  const res = await fetch(API(path), { method: 'DELETE' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
}
