import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as authApi from '@/api/auth'
import { storage } from '@/lib/storage'
import type { User } from '@/types'
import { redirectByRole } from '@/routes/roleBasedRoutes'
import type { UserRole } from '@/types/enums'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<User | null>
  register: (data: authApi.RegisterPayload) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setLoading] = useState(true)

  const loadUser = useCallback(async () => {
    const token = storage.getToken()
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const res = await authApi.getMe()
      if (res.data?.user) {
        setUser(res.data.user as User)
      } else {
        storage.clear()
        setUser(null)
      }
    } catch {
      storage.clear()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authApi.login({ email, password })
      const d = res.data as { user: User; token: string }
      if (d?.token) storage.setToken(d.token)
      if (d?.user) {
        storage.setUser(d.user)
        setUser(d.user)
        return d.user
      }
      return null
    },
    []
  )

  const register = useCallback(async (data: authApi.RegisterPayload) => {
    const res = await authApi.register(data)
    const d = res.data as { user: User; token: string }
    if (d?.token) storage.setToken(d.token)
    if (d?.user) {
      storage.setUser(d.user)
      setUser(d.user)
    }
  }, [])

  const logout = useCallback(async () => {
    storage.clear()
    setUser(null)
  }, [])

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    refreshUser: loadUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
