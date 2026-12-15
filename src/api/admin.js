// 管理员相关API接口

const API_BASE = '/api'

/**
 * 兑换激活码（个人中心调用）
 *
 * 说明：管理员登录/激活码生成/统计已迁到独立的管理后台（home-admin 仓），
 * 本文件只保留门户用户侧仍在调用的这一支；原先的 adminLogin / redemption-codes
 * 系列（后端已无对应路由）随旧管理页一并删除。
 */
export const redeemCode = async (data) => {
  const response = await fetch(`${API_BASE}/random-activation-code`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return await response.json()
}
