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
    throw new Error(payload?.error || `The request failed (${response.status}).`)
  }

  return payload
}
