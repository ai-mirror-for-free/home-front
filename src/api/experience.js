const API_BASE = '/api'

export function getStoredKey() {
  try {
    const raw = localStorage.getItem('experience_center_key')
    if (!raw) return ''
    const data = JSON.parse(raw)
    if (!data || !data.key || !data.expiresAt) return ''
    if (Date.now() > data.expiresAt) {
      localStorage.removeItem('experience_center_key')
      return ''
    }
    return data.key
  } catch (e) {
    return ''
  }
}

export function setStoredKey(key, ttlMs) {
  const data = { key, expiresAt: Date.now() + ttlMs }
  localStorage.setItem('experience_center_key', JSON.stringify(data))
}

export function clearStoredKey() {
  localStorage.removeItem('experience_center_key')
}

export async function checkQuota(token) {
  const response = await fetch(`${API_BASE}/quota`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token })
  })
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    // 429 的 detail 是后端防护中间件写死的一句脏话，不能直接显示给用户
    if (response.status === 429) throw new Error('请求过于频繁，请稍后再试')
    throw new Error(err?.message || err?.error || `查询失败 (${response.status})`)
  }
  const data = await response.json()
  if (data && data.status === false) {
    // 后端失败体历史上只有 error 字段，前端只读 message 导致真原因被吞成「查询失败」
    throw new Error(data.message || data.error || '查询失败')
  }
  return data
}

export async function sendExperience({ key, model, text, signal }) {
  const response = await fetch(`${API_BASE}/experience`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key, model, text }),
    signal
  })
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.message || `请求失败 (${response.status})`)
  }
  const data = await response.json()
  if (data && data.status === false) {
    throw new Error(data.message || '请求失败')
  }
  return data
}

export async function fetchExperienceModels(token) {
  // 模型列表按 key 收敛：转发 new-api /v1/models（TokenAuth），返回该 key
  // 所属分组 + model_limits 过滤后的模型。无 key 时不请求。
  if (!token) return []
  const response = await fetch(`${API_BASE}/experience/models`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token })
  })
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.message || err?.detail || `模型列表获取失败 (${response.status})`)
  }
  const data = await response.json()
  if (data && data.status === false) {
    throw new Error(data.message || '模型列表获取失败')
  }
  const ids = data?.models || []
  return ids.map((id) => ({ id, name: id }))
}
