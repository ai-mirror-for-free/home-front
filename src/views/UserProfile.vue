<template>
  <div class="profile-container">
    <!-- 背景装饰 -->
    <div class="orb orb-blue" style="top: 10%; left: 10%;"></div>
    <div class="orb orb-purple" style="top: 30%; right: 10%;"></div>
    
    <div class="container">
      <div class="profile-header">
        <h1 class="page-title">个人中心</h1>
        <p class="page-subtitle">管理您的账户和订阅服务</p>
        <p v-if="apiOpenFailed" class="api-open-failed">API 接入没开通，请再登录一次后再进 API 控制台。</p>
      </div>

      <div class="profile-grid">

        <!-- 套餐信息卡片 -->
        <div class="card subscription-card">
          <div class="card-header">
            <h2 class="card-title">当前套餐</h2>
          </div>
          <div class="card-body">
            <!-- 两条产品线切换（D-097）：Claude 网页镜像 / API 接口，各自独立售卖 -->
            <div class="plan-switch" role="tablist">
              <button
                type="button"
                role="tab"
                class="plan-switch-item"
                :class="{ active: activePlan === 'claude' }"
                :aria-selected="activePlan === 'claude'"
                @click="activePlan = 'claude'"
              >
                <span class="plan-switch-name">Claude · 预付费按量</span>
                <span v-if="!activated.claude" class="plan-switch-hint">未开通</span>
              </button>
              <button
                type="button"
                role="tab"
                class="plan-switch-item"
                :class="{ active: activePlan === 'api' }"
                :aria-selected="activePlan === 'api'"
                @click="activePlan = 'api'"
              >
                <span class="plan-switch-name">API · 预付费按量</span>
                <span v-if="!activated.api" class="plan-switch-hint">未开通</span>
              </button>
            </div>

            <div class="subscription-details">
              <div class="detail-item">
                <span class="detail-label">计费方式</span>
                <span class="detail-value">
                  {{ activePlan === 'claude'
                    ? '按 Token 使用量计费 (CNY)'
                    : '按模型倍率计费，额度充入 API 钱包 (CNY)' }}
                </span>
              </div>
              <div class="detail-item">
                <span class="detail-label">使用方式</span>
                <span class="detail-value">
                  {{ activePlan === 'claude'
                    ? '登录本站直接对话'
                    : '用 API 密钥接入客户端 / 代码' }}
                </span>
              </div>
            </div>
            
            <div class="subscription-actions">
              <a
                :href="purchaseLinks.taobaoUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline"
              >
                前往淘宝
              </a>
              <a
                :href="purchaseLinks.fakaUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline"
              >
                点击购买
              </a>
              <button
                v-if="activePlan === 'claude'"
                @click="goToClaudeMirror"
                class="btn btn-primary"
                :disabled="!activated.claude"
                :title="activated.claude ? '' : '尚未开通 Claude 套餐，请先购买或兑换激活码'"
              >
                {{ activated.claude ? '开始聊天' : '未开通 · 先兑换' }}
              </button>
              <button
                v-else
                @click="goToApiConsole"
                class="btn btn-primary"
                :disabled="!activated.api"
                :title="activated.api ? '' : '尚未开通 API 套餐，请先购买或兑换激活码'"
              >
                {{ activated.api ? 'API 管理' : '未开通 · 先兑换' }}
              </button>
            </div>
            
            <!-- 兑换码兑换区域 -->
            <div class="redemption-section">
              <h3 class="redemption-title">兑换码兑换</h3>
              <div class="redemption-description">
                <p>如果您有兑换码，可以在此兑换套餐或额度。</p>
              </div>
              
              <div class="redemption-form">
                <div class="form-group">
                  <label for="redemption-code" class="form-label">兑换码</label>
                  <input
                    id="redemption-code"
                    v-model="redemptionCode"
                    type="text"
                    placeholder="在此输入兑换码"
                    class="form-input"
                    :disabled="redemptionLoading"
                  />
                </div>
                
                <button 
                  @click="handleRedeemCode" 
                  class="btn btn-primary btn-full"
                  :disabled="redemptionLoading || !redemptionCode"
                >
                  <span v-if="redemptionLoading">兑换中...</span>
                  <span v-else>兑换</span>
                </button>
                
                <div v-if="redemptionMessage" class="redemption-message" :class="redemptionMessageType">
                  {{ redemptionMessage }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 额度信息卡片 -->
        <div class="card quota-card">
          <div class="card-header">
            <h2 class="card-title">使用额度</h2>
          </div>
          <div class="card-body">
            <div class="plans-list" v-if="quotaInfo.plans && quotaInfo.plans.length">
              <div v-for="plan in quotaInfo.plans" :key="plan.type" class="plan-quota-card">
                <div class="plan-quota-head">
                  <div class="plan-quota-title">
                    <span class="plan-quota-name">{{ formatPlanType(plan.type) }}</span>
                    <span v-if="plan.has_key" class="tag tag-cyan">已开通</span>
                    <span v-else class="tag tag-gray">未开通</span>
                  </div>
                  <span class="plan-quota-currency">{{ quotaInfo.currency || 'CNY' }}</span>
                </div>

                <div class="plan-quota-balance">
                  <div class="balance-label">账户余额</div>
                  <div class="balance-value">
                    <template v-if="plan.unlimited">
                      <span class="balance-unlimited">无限</span>
                    </template>
                    <template v-else-if="plan.has_key">
                      <span class="currency-symbol">¥</span>
                      <span class="amount">{{ Number(plan.balance || 0).toFixed(2) }}</span>
                    </template>
                    <template v-else>
                      <span class="currency-symbol">¥</span>
                      <span class="amount">0.00</span>
                    </template>
                  </div>
                </div>

                <div class="plan-quota-meta">
                  <div class="meta-item">
                    <span class="meta-label">累计充值</span>
                    <span class="meta-value">
                      <template v-if="plan.unlimited">—</template>
                      <template v-else>¥ {{ Number(plan.total_recharged || 0).toFixed(2) }}</template>
                    </span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">状态</span>
                    <span class="meta-value">
                      <template v-if="plan.unlimited">不限量</template>
                      <template v-else-if="plan.has_key">可用</template>
                      <template v-else>未开通</template>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div v-else-if="loadingQuota" class="plans-skeleton" aria-hidden="true">
              <div class="skeleton-block"></div>
            </div>

            <div v-else class="plans-empty">
              <span class="plans-empty-icon">💳</span>
              <p>暂无套餐额度数据</p>
            </div>

          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { updateUserQuota, normalizeQuotaInfo } from '@/api/register'
import { getPurchaseLinks, DEFAULT_TAOBAO_URL } from '@/api/siteLinks'
import { redeemCode } from '@/api/admin' // 假设redeemCode函数在admin.js中
import { apiConsoleUrl } from '@/lib/apiConsoleJump'

const userStore = useUserStore()
const route = useRoute()
const router = useRouter()
const apiOpenFailed = computed(() => route.query.apiOpen === 'failed')
const loadingQuota = ref(false)

// 新增兑换码相关变量
const redemptionCode = ref('')
const redemptionLoading = ref(false)
const redemptionMessage = ref('')
const redemptionMessageType = ref('') // 'success' or 'error'

// 购买跳转链接（来自后台「配置管理」：淘宝链接 / 发卡网址）
// 先用硬编码兜底，接口返回后再覆盖，避免首屏出现空 href
const purchaseLinks = reactive({
  taobaoUrl: DEFAULT_TAOBAO_URL,
  fakaUrl: DEFAULT_TAOBAO_URL
})

async function fetchPurchaseLinks() {
  try {
    const links = await getPurchaseLinks()
    // 未配置的链接保持兜底值（getPurchaseLinks 不再做 faka→taobao 回退，
    // 这里若直接赋值空串会让按钮 href 变成当前页）
    if (links.taobaoUrl) purchaseLinks.taobaoUrl = links.taobaoUrl
    if (links.fakaUrl) purchaseLinks.fakaUrl = links.fakaUrl
  } catch (e) {
    console.warn('获取购买链接失败，使用默认链接:', e.message)
  }
}

// 使用计算属性来响应式地获取用户信息
const userInfo = computed(() => userStore.state.userInfo)
const quotaInfo = computed(() => userStore.state.quotaInfo)

/**
 * 当前选中的产品线（D-097）：'claude' 走网页镜像，'api' 走 API 控制台。
 *
 * 默认选中规则：只开通了 API 的用户进来直接落在 API 页签，避免他先看到
 * 一个「未开通 · 先兑换」的黑按钮还以为自己买错了。
 */
const activePlan = ref('claude')
const activated = computed(() => {
  const a = quotaInfo.value && quotaInfo.value.activated
  return { claude: !!(a && a.claude), api: !!(a && a.api) }
})
watch(
  activated,
  (a) => {
    if (!a.claude && a.api) activePlan.value = 'api'
    else if (!a.api && a.claude) activePlan.value = 'claude'
  },
  { immediate: true },
)

// 格式化套餐类型 (来自后端 plans[].type)
const formatPlanType = (type) => {
  const map = {
    'claude code': 'Claude',
  }
  return map[type] || type
}

const goToClaudeMirror = () => {
  const token = userStore.getToken();
  if (!activated.value.claude) {
    alert('尚未开通 Claude 套餐，请先在淘宝购买或使用激活码兑换');
    return;
  }
  if (token) {
    const currentHostname = window.location.hostname;
    const parts = currentHostname.split('.');
    const mainDomain = parts.slice(-2).join('.');
    // 同时带上 refresh_token / session_id：Chat 域（claude.xxx）跨域拿不到本域
    // localStorage，先前只传 token，Chat 页 access token（30min）过期后无处续期，
    // 被迫弹回登录页重输密码（kaysar0801@163.com，2026-10-15）。
    // Chat 页 TokenUrlInterceptor 原生支持这两个参数，会写入它的本地存储。
    const refreshToken = localStorage.getItem('refresh_token') || ''
    const sessionId = localStorage.getItem('currentSessionId') || ''
    let targetUrl = `https://claude.${mainDomain}/?token=${encodeURIComponent(token)}`;
    if (refreshToken) targetUrl += `&refresh_token=${encodeURIComponent(refreshToken)}`;
    if (sessionId) targetUrl += `&session_id=${encodeURIComponent(sessionId)}`;
    window.open(targetUrl, '_blank');
  } else {
    alert('用户未登录或缺少访问令牌');
  }
}

/**
 * 跳到 API 控制台并带上登录态（D-097）。
 *
 * 与「开始聊天」同一套约定：URL 带 `?token=`，控制台启动时吸收进 localStorage 并把
 * 参数从地址栏抹掉（`api-console/src/lib/tokenUrl.ts`），用户不用再输一次密码。
 *
 * 本地测试（hostname 是 IP）由 `lib/consoleUrl.js` 指向 5184，避免按域名规则算出 `api.28.13` 这种废地址。
 */
async function hasApiCredential(token) {
  try {
    const r = await fetch('/api/v2/account/overview', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!r.ok) return false
    const body = await r.json()
    return !!(body && body.data && body.data.credential_ok)
  } catch (e) {
    console.warn('[api-console] credential check failed', e)
    return false
  }
}

const goToApiConsole = async () => {
  const token = userStore.getToken();
  if (!activated.value.api) {
    alert('尚未开通 API 套餐，请先在淘宝购买或使用激活码兑换');
    return;
  }
  if (!token) {
    alert('请先登录');
    return;
  }
  // 没凭据不进 API 站（那里分组下拉会是空的）。回主站登录页重输一次密码。
  if (!(await hasApiCredential(token))) {
    router.push({ path: '/login', query: { openApi: '1', apiNext: '/keys' } })
    return
  }
  const refreshToken = localStorage.getItem('refresh_token') || ''
  const sessionId = localStorage.getItem('currentSessionId') || ''
  window.open(apiConsoleUrl(token, refreshToken, sessionId, '/keys'), '_blank');
}

// 获取用户额度信息
const fetchUserQuota = async () => {
  try {
    loadingQuota.value = true
    const username = userStore.getUserName()
    const email = userStore.getUserEmail()
    
    if (!username || !email) {
      console.warn('无法获取用户额度：缺少用户名或邮箱')
      return
    }
    
    const quotaData = await updateUserQuota({ username, email })
    userStore.updateQuotaInfo(normalizeQuotaInfo(quotaData))
  } catch (error) {
    console.error('获取用户额度失败:', error.message)
    // 可以在这里添加错误提示
  } finally {
    loadingQuota.value = false
  }
}

// 兑换码兑换处理函数
const handleRedeemCode = async () => {
  if (!redemptionCode.value) {
    redemptionMessage.value = '请输入兑换码';
    redemptionMessageType.value = 'error';
    return;
  }

  redemptionLoading.value = true;
  redemptionMessage.value = '';
  
  try {
    // 从 localStorage 获取保存的用户凭据
    const savedCredentials = localStorage.getItem('userCredentials')
    let credentials = { username: '', email: '', password: '' }
    
    if (savedCredentials) {
      try {
        credentials = JSON.parse(savedCredentials)
      } catch (e) {
        console.error('解析保存的凭据失败:', e)
      }
    }
    
    const response = await redeemCode({
      code: redemptionCode.value,
      username: credentials.username || userInfo.value.name,
      email: credentials.email || userInfo.value.email,
      password: credentials.password
    });

    // 成功兑换后显示消息
    redemptionMessage.value = response.message || '兑换成功！';
    redemptionMessageType.value = 'success';

    // 清空输入框
    redemptionCode.value = '';
    
    // 刷新用户信息
    await fetchUserQuota();
  } catch (error) {
    console.error('兑换失败:', error);
    redemptionMessage.value = error.response?.data?.message || error.message || '兑换失败，请检查兑换码是否正确';
    redemptionMessageType.value = 'error';
  } finally {
    redemptionLoading.value = false;
  }
}

// 页面加载时获取用户额度信息
onMounted(() => {
  fetchPurchaseLinks()
  if (userStore.state.isLoggedIn) {
    fetchUserQuota()
  }
})

</script>

<style scoped>
.profile-container {
  min-height: 100vh;
  padding-top: 100px;
  padding-bottom: 60px;
  position: relative;
}

.profile-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 12px;
  background: var(--gradient-text);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  color: var(--text-secondary);
  font-size: 1.1rem;
}

.api-open-failed {
  margin: 12px 0 0;
  color: #b42318;
  font-size: 0.95rem;
}

.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

/* 第三列：反馈与工单已下线（D-092），此列样式随之删除 */

.card {
  padding: 32px;
  display: flex;
  flex-direction: column;
}

.card-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.card-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
}

.card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 用户信息卡片样式 */
.profile-info-card {
  grid-column: span 1;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: var(--gradient-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 700;
  color: white;
}

.user-details h3 {
  font-size: 1.5rem;
  margin-bottom: 6px;
}

.user-details p {
  color: var(--text-secondary);
  margin: 0;
}

.account-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 6px;
}

.stat-value {
  color: var(--text-primary);
  font-weight: 500;
  font-size: 1.1rem;
}

.stat-status-active {
  color: var(--accent-green);
}

/* 套餐信息卡片样式 */
.subscription-card {
  grid-column: span 1;
}

/* 两条产品线切换（D-097）：未开通的页签可点（了解产品），但主按钮禁用 */
.plan-switch {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.plan-switch-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 150px;
  padding: 10px 14px;
  border: 1px solid var(--color-border-light);
  border-radius: 10px;
  background: var(--bg-card);
  color: var(--color-text-primary);
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
}

.plan-switch-item:hover {
  border-color: var(--color-accent-warm);
}

.plan-switch-item.active {
  border-color: var(--color-accent);
  background: #FBF8F4;
  box-shadow: 0 1px 2px rgba(139, 115, 85, 0.08);
}

.plan-switch-name {
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.plan-switch-hint {
  font-size: 11px;
  color: var(--color-text-muted);
}

.subscription-badge {
  margin-bottom: 20px;
}

.subscription-details {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 24px;
  flex: 1;
}

.detail-item {
  display: flex;
  flex-direction: column;
}

.detail-label {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 6px;
}

.detail-value {
  color: var(--text-primary);
  font-weight: 500;
  font-size: 1.1rem;
}

.status-message {
  color: #ef4444;
  font-weight: 500;
}

.subscription-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}

.subscription-actions .btn {
  flex: 1 1 140px;
  min-width: 0;
  padding: 0.85rem 1.2rem;
  font-size: 0.9rem;
}

@media (max-width: 480px) {
  .subscription-actions {
    flex-direction: column;
    gap: 10px;
  }
  .subscription-actions .btn {
    width: 100%;
    flex: none;
  }
}

.redemption-section {
  padding: 20px;
  background: var(--bg-card-hover);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  width: 100%;
}

.redemption-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px 0;
}

.redemption-description {
  margin-bottom: 16px;
}

.redemption-description p {
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
  font-size: 0.95rem;
}

.redemption-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  color: var(--text-primary);
  font-weight: 500;
  font-size: 0.95rem;
}

.form-input {
  padding: 12px 16px;
  border: 2px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 1rem;
  background-color: var(--bg-card);
  color: var(--text-primary);
  transition: border-color 0.3s;
}

.form-input:focus {
  outline: none;
  border-color: var(--accent-cyan);
}

.form-input:disabled {
  background-color: var(--bg-disabled);
  cursor: not-allowed;
}

.btn-full {
  width: 100%;
}

.redemption-message {
  padding: 12px;
  border-radius: var(--radius-md);
  text-align: center;
  font-weight: 500;
  margin-top: 8px;
}

.redemption-message.success {
  background-color: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: #22c55e;
}

.redemption-message.error {
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #ef4444;
}

/* 额度信息卡片样式 */
.quota-card {
  grid-column: span 1;
}

.plans-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.plan-quota-card {
  padding: 22px 24px;
  background: var(--bg-card-hover);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.plan-quota-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.plan-quota-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.plan-quota-name {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 500;
  color: var(--text-primary);
}

.tag-gray {
  color: var(--text-muted);
  border-color: var(--border);
  background: rgba(255,255,255,0.04);
}

.plan-quota-currency {
  font-size: 0.8rem;
  color: var(--text-secondary);
  padding: 3px 10px;
  border: 1px solid var(--border);
  border-radius: 999px;
  letter-spacing: 0.05em;
}

.plan-quota-balance {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 0;
  border-top: 1px dashed var(--border);
  border-bottom: 1px dashed var(--border);
}

.balance-label {
  font-size: 0.82rem;
  color: var(--text-secondary);
  letter-spacing: 0.04em;
}

.balance-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  color: var(--text-primary);
}

.balance-value .currency-symbol {
  font-size: 1.1rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.balance-value .amount {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 600;
  color: var(--accent-cyan);
  letter-spacing: -0.01em;
}

.balance-unlimited {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 600;
  background: var(--gradient-accent, linear-gradient(135deg, #38bdf8, #a78bfa));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  letter-spacing: 0.02em;
}

.plan-quota-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-label {
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.meta-value {
  font-size: 0.95rem;
  color: var(--text-primary);
  font-weight: 500;
}

.plans-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 16px;
  gap: 12px;
  color: var(--text-secondary);
  font-size: 0.95rem;
  text-align: center;
}

.plans-empty-icon {
  font-size: 2.2rem;
  opacity: 0.6;
}

/* 兑换码卡片样式 */
.redemption-card {
  grid-column: span 1;
}

.redemption-description {
  margin-bottom: 20px;
}

.redemption-description p {
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
}

.redemption-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  color: var(--text-primary);
  font-weight: 500;
  font-size: 0.95rem;
}

.form-input {
  padding: 12px 16px;
  border: 2px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 1rem;
  background-color: var(--bg-card);
  color: var(--text-primary);
  transition: border-color 0.3s;
}

.form-input:focus {
  outline: none;
  border-color: var(--accent-cyan);
}

.form-input:disabled {
  background-color: var(--bg-disabled);
  cursor: not-allowed;
}

.btn-full {
  width: 100%;
}

.redemption-message {
  padding: 12px;
  border-radius: var(--radius-md);
  text-align: center;
  font-weight: 500;
}

.redemption-message.success {
  background-color: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: #22c55e;
}

.redemption-message.error {
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #ef4444;
}

/* 按钮样式 */
.btn {
  padding: 12px 24px;
  border-radius: var(--radius-md);
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: var(--transition);
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-primary {
  background: var(--gradient-accent);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(56, 189, 248, 0.4);
}

.btn-primary:disabled {
  /* 2026-11-19：原为 var(--bg-disabled)（全局从未定义 → 背景变透明，白字不可见） */
  background: var(--color-bg-accent);
  color: var(--color-text-muted);
  box-shadow: none;
  cursor: not-allowed;
  transform: none;
}

.btn-outline {
  background: transparent;
  color: var(--text-primary);
  border: 2px solid var(--border);
}

.btn-outline:hover {
  border-color: var(--accent-cyan);
  color: var(--accent-cyan);
}

/* 悬浮客服按钮样式 */
.floating-support {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 1000;
}

.support-toggle {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: var(--bg-card);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: var(--transition);
  color: var(--text-secondary);
}

.support-toggle:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 25px rgba(56, 189, 248, 0.6);
}

.support-dropdown {
  position: absolute;
  bottom: 70px;
  right: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(10px);
  transition: all 0.3s ease;
  width: 220px;
}

.support-dropdown.active {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  text-decoration: none;
  transition: var(--transition);
  backdrop-filter: blur(10px);
}

.dropdown-item:hover {
  background: var(--bg-card-hover);
  border-color: var(--border-glow);
  transform: translateX(-5px);
}

.dropdown-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
}
/* 骨架灰条已随反馈卡片下线（D-092）：本页剩余卡片用 .plans-skeleton 的骨架 */

.plans-skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 空状态与骨架同高，加载完成时额度卡高度不变 */
.plans-empty {
  min-height: 155px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.plans-skeleton .skeleton-block {
  /* 与「一个套餐卡 / 空状态占位」高度对齐，加载完成不跳动 */
  height: 155px;
  border-radius: var(--radius-lg);
  background: linear-gradient(
    90deg,
    var(--color-bg-secondary) 25%,
    var(--color-bg-accent, #efece6) 37%,
    var(--color-bg-secondary) 63%
  );
  background-size: 400% 100%;
  animation: skeleton-shimmer 1.4s ease infinite;
}

@keyframes skeleton-shimmer {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}

</style>