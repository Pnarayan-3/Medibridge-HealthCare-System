import { createContext, useCallback, useMemo, useState } from 'react'
import { authService } from '../services/authService'
import { apiClient } from '../services/apiClient'

export const AuthContext = createContext(null)

const parseJwtRole = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const rawRole = payload.role || payload.roles || payload.authorities
    if (Array.isArray(rawRole)) {
      return rawRole[0]?.replace('ROLE_', '') || 'USER'
    }
    if (typeof rawRole === 'string') {
      return rawRole.replace('ROLE_', '')
    }
    return 'USER'
  } catch {
    return 'USER'
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('medibridge_token') || '')
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('medibridge_user')
    return saved ? JSON.parse(saved) : null
  })

  const login = useCallback(async (credentials) => {
    const loginResponse = await authService.login(credentials)
    const nextToken = loginResponse.token
    const role = (loginResponse.role || parseJwtRole(nextToken) || 'USER').replace('ROLE_', '')

    // Store token first so the interceptor can use it
    sessionStorage.setItem('medibridge_token', nextToken)

    // Fetch numeric user ID from /users/me
    let userId = null
    let userEmail = null
    let consentGiven = null
    let consentDate = null
    try {
      const { data } = await apiClient.get('/users/me')
      userId = data.id ?? null
      userEmail = data.email ?? null
      consentGiven = data.consentGiven ?? null
      consentDate = data.consentDate ?? null
    } catch {
      // non-critical — profile page will still work without it
    }

    const nextUser = {
      id: userId,
      username: loginResponse.username || credentials.username,
      email: userEmail,
      role,
      consentGiven,
      consentDate,
    }
    sessionStorage.setItem('medibridge_user', JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
    return loginResponse
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem('medibridge_token')
    sessionStorage.removeItem('medibridge_user')
    setToken('')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      role: user?.role || 'USER',
      login,
      logout,
    }),
    [login, logout, token, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
