export async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const payload = response.status === 204 ? null : await response.json()
  if (!response.ok) {
    const error = new Error(payload?.error || `The request failed (${response.status}).`)
    error.status = response.status
    throw error
  }

  return payload
}
