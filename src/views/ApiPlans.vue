<template>
  <main class="api-page">
    <div class="orb" style="width:600px;height:600px;background:radial-gradient(circle,rgba(167,139,250,0.10) 0%,transparent 70%);top:-100px;left:50%;transform:translateX(-50%);pointer-events:none;"></div>

    <div class="container">
      <div class="page-header">
        <span class="tag tag-purple">API 套餐</span>
        <h1 class="page-title">API 套餐 · 即买即用</h1>
        <p class="page-desc">
          API 套餐不绑定本站账号：买完拿到 API Key，就能接入自己的应用、脚本或工作流。
          本页也可以直接用 Key 试跑一次，确认模型效果后再下单。
        </p>
        <div class="api-notice">
          <span class="api-notice-icon">i</span>
          <div class="api-notice-text">
            <strong>「在线体验」是 API 调试工具，不是聊天网站。</strong>
            仅用于验证 API Key、测试模型输出与图片生成，不提供对话记录与多轮上下文。
            想用 Claude 网页版对话，请前往<router-link to="/profile" class="api-notice-link">个人中心</router-link>。
          </div>
        </div>
      </div>

      <!-- 本页两个分区：套餐与购买 / 在线体验 -->
      <div class="page-tabs">
        <button class="page-tab" :class="{ active: tab === 'plan' }" @click="setTab('plan')">
          <span class="page-tab-icon">🧾</span>
          <div class="page-tab-text">
            <span class="page-tab-name">套餐与购买</span>
            <span class="page-tab-desc">官方原价 Token，按量计费</span>
          </div>
        </button>
        <button class="page-tab" :class="{ active: tab === 'experience' }" @click="setTab('experience')">
          <span class="page-tab-icon">🧪</span>
          <div class="page-tab-text">
            <span class="page-tab-name">在线体验</span>
            <span class="page-tab-desc">输入 Key，查余额、试跑模型</span>
          </div>
        </button>
      </div>

      <!-- ========== 套餐与购买 ========== -->
      <section v-show="tab === 'plan'" class="tab-panel">
        <div class="plan-wrapper">
          <ApiPlanCard :plan="apiPlan" :faka-url="fakaUrl" />
        </div>

        <div class="info-grid">
          <div class="info-card card">
            <h3>支持的厂商</h3>
            <ul>
              <li><strong>Claude</strong> (Anthropic) - 对话 / 推理 / 长文档</li>
              <li><strong>Gemini</strong> (Google) - 多模态 / 长上下文</li>
              <li><strong>OpenAI</strong> - 对话 / 工具调用 / 多模态</li>
            </ul>
          </div>
          <div class="info-card card">
            <h3>接入方式</h3>
            <ul>
              <li>兼容 OpenAI 协议，统一 BaseURL 即可切换模型</li>
              <li>支持 Function Calling、流式输出、多轮对话</li>
              <li>提供请求日志、用量统计、错误码说明</li>
            </ul>
          </div>
          <div class="info-card card">
            <h3>计费方式</h3>
            <p>
              API 套餐按<strong>各厂商官方原价</strong>计费，可前往 Anthropic / Google / OpenAI 官网查询模型单价，我们不额外加价。
              余额永久有效，用多少扣多少。细则见<router-link to="/billing-rules" class="inline-link">计费规则</router-link>。
            </p>
          </div>
        </div>

        <div class="compare-block">
          <div class="section-header">
            <span class="tag tag-orange">差异化</span>
            <h2>API 套餐：卖的是稳定与保真，不是低价</h2>
            <p class="section-sub">市面上不少低价 Token 套餐靠压缩成本换取价格优势；我们的 API 套餐按官方原价计费，把成本花在稳定性和保真度上。</p>
          </div>
          <div class="compare-table card">
            <div class="compare-row compare-head">
              <div></div>
              <div>低价 Token 套餐</div>
              <div>本站 API 套餐</div>
            </div>
            <div class="compare-row">
              <div class="compare-label">价格</div>
              <div>明显低于官方原价</div>
              <div>官方原价，明码标价不加价</div>
            </div>
            <div class="compare-row">
              <div class="compare-label">Token 保真</div>
              <div>共享号池 / 非官方渠道，可能降级、截断上下文或换模型</div>
              <div>官方渠道 Token，不降智、不截断上下文、不偷换模型</div>
            </div>
            <div class="compare-row">
              <div class="compare-label">并发能力</div>
              <div>常见限速、排队与超时</div>
              <div>高并发，面向生产环境</div>
            </div>
            <div class="compare-row">
              <div class="compare-label">适用场景</div>
              <div>个人尝鲜、低成本试用</div>
              <div>企业生产、批量任务、自有后端服务</div>
            </div>
          </div>
        </div>

        <div class="panel-cta">
          <button class="btn btn-primary btn-lg" @click="setTab('experience')">
            已有 Key？先在线试跑
          </button>
        </div>
      </section>

      <!-- ========== 在线体验 ========== -->
      <section v-show="tab === 'experience'" class="tab-panel">
        <ExperienceView embedded />
      </section>

      <div class="page-note">
        <p>API 套餐按需购买、按量使用，具体价格请前往淘宝店铺查看。</p>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPurchaseLinks, DEFAULT_TAOBAO_URL } from '@/api/siteLinks'
import ApiPlanCard from '@/components/ApiPlanCard.vue'
import ExperienceView from '@/views/Experience.vue'

const route = useRoute()
const router = useRouter()

const fakaUrl = ref(DEFAULT_TAOBAO_URL)

const apiPlan = ref({
  id: 'api-vip',
  name: 'VIP',
  subtitle: 'API 接口 · 全模型',
  iconSrc: '/icon/openrouter.svg',
  iconBg: 'rgba(167,139,250,0.15)',
  taobaoUrl: DEFAULT_TAOBAO_URL,
  features: [
    { text: '按 Token 使用量计费', included: true },
    { text: 'Claude / Gemini / OpenAI 全系模型', included: true },
    { text: '统一 API Key · 对话 / 工具调用 / 多模态', included: true },
    { text: '对接自有应用 / OpenWebUI等', included: true },
    { text: '支持高并发，面向生产环境', included: true },
    { text: '支持批量脚本与自动化调用', included: true },
    { text: '支持自定义后端接入 (自建服务/中转网关)', included: true },
    { text: '按各厂商官方原价计费', included: true },
    { text: '官方渠道 Token，不降级不换模型', included: true },
    { text: '技术支持', included: true },
  ],
})

// tab 由 query 驱动：/plans-api?tab=experience（老的 /experience 会重定向到这里）
const tab = ref(route.query.tab === 'experience' ? 'experience' : 'plan')

watch(
  () => route.query.tab,
  (t) => {
    tab.value = t === 'experience' ? 'experience' : 'plan'
  }
)

function setTab(next) {
  if (tab.value === next) return
  tab.value = next
  router.replace({
    path: '/plans-api',
    query: next === 'experience' ? { tab: 'experience' } : {},
    hash: ''
  })
}

onMounted(async () => {
  try {
    const links = await getPurchaseLinks()
    fakaUrl.value = links.fakaUrl
    apiPlan.value.taobaoUrl = links.taobaoUrl
  } catch (e) {
    console.warn('获取购买链接失败，使用默认链接:', e.message)
  }
})
</script>

<style scoped>
.api-page {
  padding-top: 100px;
  padding-bottom: 100px;
  position: relative;
  overflow: hidden;
}
.page-header {
  text-align: center;
  padding: 60px 32px;
  background: linear-gradient(180deg, var(--color-bg-secondary) 0%, var(--color-bg-primary) 100%);
  border-bottom: 1px solid var(--color-border-light);
  margin-bottom: 48px;
}
.page-title {
  font-family: var(--font-display);
  font-size: clamp(2rem, 4vw, 3.2rem);
  font-weight: 400;
  margin: 16px 0 16px;
  letter-spacing: -0.02em;
}
.page-desc {
  color: var(--color-text-muted);
  font-size: 1.05rem;
  max-width: 640px;
  margin: 0 auto;
  line-height: 1.8;
}

.api-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  max-width: 760px;
  margin: 24px auto 0;
  padding: 14px 18px;
  background: rgba(56,189,248,0.06);
  border: 1px solid rgba(56,189,248,0.25);
  border-radius: var(--radius-md, 12px);
  text-align: left;
}
.api-notice-icon {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--color-accent-cyan, #38bdf8);
  color: #fff;
  font-size: 12px;
  font-style: italic;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 2px;
}
.api-notice-text {
  font-size: 0.88rem;
  line-height: 1.75;
  color: var(--color-text-secondary);
}
.api-notice-text strong { color: var(--color-text-primary); }
.api-notice-link { color: var(--color-accent); text-decoration: none; }
.api-notice-link:hover { text-decoration: underline; }

/* Tabs */
.page-tabs {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 48px;
  flex-wrap: wrap;
}
.page-tab {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 28px;
  background: #FFFFFF;
  border: 1.5px solid var(--color-border-light);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--transition);
  font-family: var(--font-body);
  text-align: left;
  min-width: 260px;
}
.page-tab:hover {
  border-color: var(--color-accent-warm);
  transform: translateY(-2px);
  box-shadow: var(--shadow-soft);
}
.page-tab.active {
  border-color: var(--color-primary);
  background: linear-gradient(135deg, rgba(184,116,75,0.04) 0%, rgba(184,116,75,0.08) 100%);
  box-shadow: var(--shadow-medium);
}
.page-tab-icon {
  font-size: 28px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg-accent);
  border-radius: 12px;
  flex-shrink: 0;
}
.page-tab-text { display: flex; flex-direction: column; gap: 2px; }
.page-tab-name {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 500;
  color: var(--color-text-primary);
}
.page-tab-desc { font-size: 0.82rem; color: var(--color-text-muted); }

.tab-panel { margin-bottom: 60px; }

.plan-wrapper {
  display: flex;
  justify-content: center;
  margin-bottom: 60px;
}

/* 信息卡 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 80px;
}
.info-card { padding: 28px; text-align: left; }
.info-card h3 {
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 500;
  margin: 0 0 12px;
  color: var(--color-text-primary);
}
.info-card p {
  color: var(--color-text-secondary);
  font-size: 0.95rem;
  line-height: 1.8;
  margin: 0;
}
.info-card ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.info-card ul li {
  position: relative;
  padding-left: 20px;
  color: var(--color-text-secondary);
  font-size: 0.95rem;
  line-height: 1.7;
}
.info-card ul li::before {
  content: '·';
  position: absolute;
  left: 4px; top: -2px;
  color: var(--color-accent);
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1;
}
.info-card strong { color: var(--color-text-primary); font-weight: 600; }
.inline-link { color: var(--color-accent); text-decoration: none; }
.inline-link:hover { text-decoration: underline; }

/* 对比表 */
.compare-block { margin-bottom: 60px; }
.section-header { text-align: center; margin-bottom: 40px; }
.section-header .section-sub {
  color: var(--color-text-muted);
  font-size: 0.98rem;
  line-height: 1.8;
  max-width: 680px;
  margin: 12px auto 0;
}
.section-header h2 {
  font-family: var(--font-display);
  font-size: clamp(1.7rem, 3vw, 2.2rem);
  font-weight: 400;
  margin: 12px 0 0;
  letter-spacing: -0.01em;
}
.compare-table { padding: 0; overflow: hidden; max-width: 880px; margin: 0 auto; }
.compare-row {
  display: grid;
  grid-template-columns: 160px 1fr 1fr;
  align-items: center;
  padding: 18px 28px;
  border-bottom: 1px solid var(--color-border-light);
  font-size: 0.95rem;
  color: var(--color-text-secondary);
  text-align: left;
}
.compare-row:last-child { border-bottom: none; }
.compare-row:nth-child(even) { background: var(--color-bg-secondary); }
.compare-head {
  background: var(--color-bg-primary) !important;
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--color-text-primary);
  font-size: 1rem;
}
.compare-head > div:nth-child(2),
.compare-head > div:nth-child(3) { color: var(--color-accent); }
.compare-label { font-weight: 600; color: var(--color-text-primary); }

.panel-cta { display: flex; justify-content: center; }
.panel-cta .btn { text-decoration: none; }

.page-note {
  text-align: center;
  padding: 20px;
  color: var(--color-text-muted);
  font-size: 0.85rem;
  font-style: italic;
  font-family: var(--font-display);
}

@media (max-width: 1024px) {
  .info-grid { grid-template-columns: 1fr; }
}
@media (max-width: 768px) {
  .page-tabs { flex-direction: column; align-items: stretch; }
  .page-tab { min-width: 0; }
  .compare-row { grid-template-columns: 1fr; gap: 6px; padding: 16px 20px; }
  .compare-label { font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text-muted); }
  .compare-row > div:not(.compare-label) { padding-left: 12px; }
  .compare-head > div:not(.compare-label) { padding-left: 0; }
}
</style>
