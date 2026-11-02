import { createContext, useContext } from 'react'
import type { User } from '@supabase/supabase-js'

export interface AuthState {
  user: User | null
  loading: boolean
  isLeader: boolean
}

export const AuthContext = createContext<AuthState>({ user: null, loading: true, isLeader: false })
export const useAuth = () => useContext(AuthContext)

