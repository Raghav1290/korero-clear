const BASE = import.meta.env.VITE_API_BASE_URL ?? '/api'

/**
 * Translate medical text or a file.
 * @param {{ text?: string, file?: File }} params
 * @returns {Promise<object>} structured translation result
 */
export async function translate({ text, file }) {
  let body
  const headers = {}

  if (file) {
    const fd = new FormData()
    fd.append('file', file)
    body = fd
  } else {
    body = JSON.stringify({ text })
    headers['Content-Type'] = 'application/json'
  }

  const res = await fetch(`${BASE}/translate`, { method: 'POST', body, headers })

  const data = await res.json().catch(() => ({ error: 'Unexpected server response.' }))

  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }

  return data
}
