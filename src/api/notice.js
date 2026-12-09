import axios from 'axios'

/**
 * 公告中心（门户）
 *
 * 数据源：A 端 claude_agent 的公告接口，真源是 new-api `console_setting.announcements`。
 * 决策见 deploy/decisions/decisions.md D-087：
 *   - 门户是「信息站」：大字报（最新一条）+「公告」历史列表（列表点条目看详情）
 *   - 已读 = 用户显式关闭；登录用户写 SQL（跨站跨设备），访客写 localStorage
 *
 * 注意：`/api/v1` 在门户 nginx 上转发到 claude_web → claude_agent（与登录同一个后端），
 * 所以这里的 token 就是 claude_agent 签发的那个（localStorage.key = 'token'）。
 */

const API_BASE_URL = '/api/v1/notice'

function authHeaders() {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/** 最新一条 + 历史列表 + 已读 hash（访客也能调，只是没有 seen_hashes） */
export async function getAnnouncements(debug = false) {
  try {
    const response = await axios.get(`${API_BASE_URL}/announcements`, {
      headers: authHeaders(),
      params: debug ? { debug: 1 } : undefined,
      // 公告失败不能影响首屏，交给调用方 fail-open
      validateStatus: (s) => s >= 200 && s < 500,
    })
    return response.data || null
  } catch (error) {
    console.warn('获取公告失败:', error.message)
    return null
  }
}

/** 显式关闭 → 记已读（未登录返回 false，由调用方写 localStorage） */
export async function ackNotice(hash, source = 'portal') {
  const token = localStorage.getItem('token')
  if (!token || !hash) return false
  try {
    await axios.post(
      `${API_BASE_URL}/ack`,
      { hash, source },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    return true
  } catch (error) {
    // 乐观更新：失败不回滚、不打扰用户，最多下次进站再弹一次
    console.warn('公告已读上报失败:', error.message)
    return false
  }
}

export default { getAnnouncements, ackNotice }
