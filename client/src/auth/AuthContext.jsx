import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true

    apiRequest('/auth/me')
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error) => {
        if (active && error.status !== 401) setAuthError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function signIn(credentials) {
    const result = await apiRequest('/auth/signin', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    setUser(result.user)
    setAuthError('')
    return result.user
  }

  async function signUp(details) {
    return apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(details),
    })
  }

  async function signOut() {
    await apiRequest('/auth/signout', { method: 'POST' })
    setUser(null)
  }

  const value = useMemo(
    () => ({ user, loading, authError, signIn, signUp, signOut }),
    [user, loading, authError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}
