import { useEffect, useState } from 'react'

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Something went wrong')
  return data
}

// Returns { loading, data, error } for a GET path; re-fetches when the path changes.
export function useApi(path) {
  const [state, setState] = useState({})
  useEffect(() => {
    let live = true
    api(path).then((data) => live && setState({ path, data }), (error) => live && setState({ path, error }))
    return () => { live = false }
  }, [path])
  return state.path === path ? state : { loading: true }
}

export const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`
