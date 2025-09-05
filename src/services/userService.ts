import type { UsersState } from '@/types/user.types'
import { fetchJSON } from './storageService'
export const getUsers = () => fetchJSON<UsersState>('/api/users')
