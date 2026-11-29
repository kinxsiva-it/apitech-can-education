import { useCallback, useEffect, useState } from 'react'
import { useAdmin } from '../auth/context'
import { api, errorMessage, HttpError } from '../lib/http'
export function useResource<T>(
  path: string,
  { keepDataWhileRefreshing = false } = {},
) {
  const { session } = useAdmin()
  const token = session?.access_token ?? ''
  const userId = session?.user.id ?? ''
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState<{
    key: string
    userId?: string
    path?: string
    data?: T
    error?: string
  }>({ key: '' })
  const key = `${token}:${path}:${revision}`
  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    let active = true
    api<T>(token, path, { signal: controller.signal })
      .then((data) => {
        if (active) setResult({ key, userId, path, data })
      })
      .catch((error) => {
        if (active) setResult((previous) => ({
          key, userId, path, error: errorMessage(error),
          data:
            keepDataWhileRefreshing &&
            previous.userId === userId && previous.path === path &&
            !(error instanceof HttpError && [401, 403].includes(error.status))
              ? previous.data
              : undefined,
        }))
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [key, path, token, userId, keepDataWhileRefreshing])
  const reload = useCallback(() => setRevision((n) => n + 1), [])
  // Editors opt in to same-owner continuity; ordinary lists retain their defaults.
  const retainData = keepDataWhileRefreshing && Boolean(token) &&
    result.userId === userId && result.path === path
  return {
    data: result.key === key || retainData ? result.data : undefined,
    // Counts may retain the last response while refreshing this exact account/resource.
    previousData:
      token && result.key.startsWith(`${token}:${path}:`)
        ? result.data
        : undefined,
    error: result.key === key ? result.error : undefined,
    reload,
    token,
    userId,
  }
}
