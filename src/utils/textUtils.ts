// Simple client id generator to avoid bringing uuid on client
export const genId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
