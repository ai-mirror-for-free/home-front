/**
 * 主站 → API 控制台的跳转（D-149）。
 *
 * 只拼本站算出来的地址，不接受任意外链：apiNext 必须是站内相对路径。
 * token 仍走 URL 吸收（与「开始聊天」同一套），密码不出现在这里。
 */
import { consoleBase } from './consoleUrl'

export function safeApiNext(raw) {
  const s = typeof raw === 'string' ? raw : ''
  if (!s.startsWith('/') || s.startsWith('//') || s.includes('\\') || s.includes('://')) {
    return '/keys'
  }
  return s
}

export function apiConsoleUrl(token, refreshToken, sessionId, apiNext) {
  const url = new URL(safeApiNext(apiNext), `${consoleBase()}/`)
  if (token) url.searchParams.set('token', token)
  if (refreshToken) url.searchParams.set('refresh_token', refreshToken)
  if (sessionId) url.searchParams.set('session_id', sessionId)
  return url.toString()
}
