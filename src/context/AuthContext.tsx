import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, getToken, setToken } from '../lib/api'
import type { LoginResult, User } from '../types'

interface AuthContextValue {
  user: User | null
  token: string
  isLoading: boolean
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<User>
  logout: () => void
  refreshUser: () => Promise<User | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  // Token disimpan di state + localStorage; tanpa state, komponen tidak re-render setelah login/logout.
  const [token, setTokenState] = useState(() => getToken())

  const meQuery = useQuery({
    queryKey: ['me', token],
    queryFn: ({ signal }) => api.get<User>('/users/_current', signal),
    enabled: Boolean(token),
    retry: false,
    staleTime: 60_000,
  })

  const refreshUser = useCallback(async () => {
    const current = getToken()
    if (!current) return null
    try {
      const user = await queryClient.fetchQuery({
        queryKey: ['me', current],
        queryFn: ({ signal }) => api.get<User>('/users/_current', signal),
        staleTime: 0,
      })
      return user
    } catch {
      return null
    }
  }, [queryClient])

  const login = useCallback(
    async (username: string, password: string) => {
      const result = await api.post<LoginResult>('/users/_login', { username, password }, { auth: false })
      setToken(result.token)
      const user = await queryClient.fetchQuery({
        queryKey: ['me', result.token],
        queryFn: ({ signal }) => api.get<User>('/users/_current', signal),
      })
      setTokenState(result.token)
      // Data yang sempat ter-cache sebagai tamu (mis. detail produk tanpa opsi varian) harus diambil ulang dengan token.
      void queryClient.invalidateQueries()
      return user
    },
    [queryClient],
  )

  const logout = useCallback(() => {
    setToken('')
    setTokenState('')
    queryClient.clear()
  }, [queryClient])

  // Token bisa saja kedaluwarsa/ditolak: query error 401 -> bersihkan sesi.
  const unauthorized = Boolean(token) && meQuery.isError && (meQuery.error as { status?: number })?.status === 401
  const effectiveUser = !token || unauthorized ? null : (meQuery.data ?? null)

  const value = useMemo<AuthContextValue>(
    () => ({
      user: effectiveUser,
      token: token || '',
      isLoading: Boolean(token) && !unauthorized && meQuery.isPending,
      isAuthenticated: Boolean(effectiveUser),
      login,
      logout,
      refreshUser,
    }),
    [effectiveUser, token, unauthorized, meQuery.isPending, login, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
