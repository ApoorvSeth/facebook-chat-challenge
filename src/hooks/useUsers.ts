import { create } from 'zustand'
import type { User, UsersState } from '@/types/user.types'

type Actions = {
  load: (s: UsersState) => void
  getById: (id: string) => User | undefined
  list: () => User[]
}

export const useUsers = create<UsersState & Actions>((set, get) => ({
  users: {},
  load: (s) => set(() => s),
  getById: (id) => get().users[id],
  list: () => Object.values(get().users),
}))
