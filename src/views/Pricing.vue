<template>
  <main class="pricing-page">
    <div class="orb" style="width:600px;height:600px;background:radial-gradient(circle,rgba(139,115,85,0.08) 0%,transparent 70%);top:-100px;left:50%;transform:translateX(-50%);pointer-events:none;"></div>

    <div class="container">
      <div class="page-header">
        <span class="tag tag-cyan">灵活定价</span>
        <h1 class="page-title">选择适合你的方案</h1>
        <p class="page-desc">
          目前本站提供 claude 镜像与 api 两种套餐服务，您可依据自己的需求选择合适的套餐。
        </p>

        <!-- 购买入口：独立组件，挂在标题区里（两个套餐共用同一批购买链接，不必每卡一份） -->
        <PurchaseActions />
      </div>

      <div class="plan-grid">
        <ApiPlanCard :plan="mirrorPlan" :faka-url="fakaUrl">
          <template #footer>
            <RouterLink to="/billing-rules" class="plan-detail-link">查看计费规则 →</RouterLink>
          </template>
        </ApiPlanCard>
        <ApiPlanCard :plan="apiPlan" :faka-url="fakaUrl">
          <template #footer>
            <RouterLink to="/profile" class="plan-detail-link">进入个人中心兑换 →</RouterLink>
          </template>
        </ApiPlanCard>
      </div>

      <!-- 两种服务怎么选 -->
      <div class="compare-block">
        <div class="section-header">
          <span class="tag tag-orange">对比一览</span>
          <h2>两种服务怎么选？</h2>
        </div>
        <div class="compare-table card">
          <div class="compare-row compare-head">
            <div></div>
            <div>Claude 镜像服务</div>
            <div>API 接口服务</div>
          </div>
          <div class="compare-row">
            <div class="compare-label">适用人群</div>
            <div>个人用户 / 创作者</div>
            <div>开发者 / 团队</div>
          </div>
          <div class="compare-row">
            <div class="compare-label">使用方式</div>
            <div>登录本站直接对话</div>
            <div>用 API Key 接入应用</div>
          </div>
          <div class="compare-row">
            <div class="compare-label">支持模型</div>
            <div>仅 Claude 全系</div>
            <div>Claude / Gemini / OpenAI</div>
          </div>
          <div class="compare-row">
            <div class="compare-label">计费</div>
            <div>额度制 (等同 Claude Pro)</div>
            <div>按官方原价 (Token / 次)</div>
          </div>
          <div class="compare-row">
            <div class="compare-label">5 小时限制</div>
            <div>无</div>
            <div>无</div>
          </div>
          <div class="compare-row">
            <div class="compare-label">需要 API Key</div>
            <div>否</div>
            <div>是</div>
          </div>
        </div>
      </div>

      <div class="pricing-note">
        <p>所有套餐按 Token 使用量计费，具体价格以淘宝店铺实际发布为准</p>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  getPurchaseLinks,
  DEFAULT_TAOBAO_URL as defaultTaobaoUrlConstant
} from '@/api/siteLinks'
import ApiPlanCard from '@/components/ApiPlanCard.vue'
import PurchaseActions from '../components/PurchaseActions.vue'

// 「前往查看套餐价格」跳转的发卡网址（后台配置管理 → 发卡网址）
// 未配置时 getPurchaseLinks 已回退到淘宝链接，这里初值也先给淘宝链接避免空 href
const fakaUrl = ref(defaultTaobaoUrlConstant)

const mirrorPlan = ref({
  id: 'mirror-vip',
  name: 'VIP',
  subtitle: 'Claude 镜像 · 全功能',
  iconSrc: '/icon/anthropic.svg',
  iconBg: 'rgba(56,189,248,0.15)',
  taobaoUrl: defaultTaobaoUrlConstant,
  features: [
    { text: '按 Token 使用量计费', included: true },
    { text: 'Claude 全系模型访问 (Opus / Sonnet / Haiku)', included: true },
    { text: 'Web 端直接对话，无需翻墙', included: true },
    { text: '按官方预估对话次数折算，等同 Claude Pro', included: true },
    { text: '无 5 小时额度限制', included: true },
    { text: '技术支持', included: true },
  ],
})

const apiPlan = ref({
  id: 'api-vip',
  name: 'VIP',
  subtitle: 'API 接口 · 全模型',
  iconSrc: '/icon/openrouter.svg',
  iconBg: 'rgba(167,139,250,0.15)',
  taobaoUrl: defaultTaobaoUrlConstant,
  features: [
    { text: '按 Token 使用量计费', included: true },
    { text: 'Claude / Gemini / OpenAI 全系模型', included: true },
    { text: '统一 API Key · 对话 / 工具调用 / 多模态', included: true },
    { text: '对接自有应用 / Claude Code 等', included: true },
    { text: '支持高并发，面向生产环境', included: true },
    { text: '支持批量脚本与自动化调用', included: true },
    { text: '支持自定义后端接入 (自建服务/中转网关)', included: true },
    { text: '按各厂商官方原价计费', included: true },
    { text: '官方渠道 Token，不降级不换模型', included: true },
    { text: '技术支持', included: true },
  ],
})

onMounted(async () => {
  try {
    const links = await getPurchaseLinks()
    fakaUrl.value = links.fakaUrl
    mirrorPlan.value.taobaoUrl = links.taobaoUrl
    apiPlan.value.taobaoUrl = links.taobaoUrl
  } catch (error) {
    console.log('获取购买链接失败，使用默认链接')
  }
})
</script>

<style scoped>
.pricing-page {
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
  margin-bottom: 80px;
}
.page-title {
  font-family: var(--font-display);
  font-size: clamp(2rem, 4vw, 3.2rem);
  font-weight: 400;
  margin: 16px 0 16px;
  letter-spacing: -0.02em;
}
.page-desc { color: var(--color-text-muted); font-size: 1.05rem; max-width: 560px; margin: 0 auto; line-height: 1.8; }

.plan-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto 80px;
  align-items: stretch;
}
/* 并列展示时限宽失效，由网格列宽决定（套餐卡组件默认单卡居中 560px） */
.plan-grid :deep(.plan-card) {
  max-width: none;
}
.plan-detail-link {
  color: var(--color-accent);
  text-decoration: none;
  font-size: 0.9rem;
}
.plan-detail-link:hover { text-decoration: underline; }

/* 对比表 */
.compare-block { margin-bottom: 60px; }
.section-header { text-align: center; margin-bottom: 40px; }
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

.pricing-note {
  text-align: center;
  padding: 20px;
  color: var(--color-text-muted);
  font-size: 0.85rem;
  font-style: italic;
  font-family: var(--font-display);
}

@media (max-width: 768px) {
  .compare-row { grid-template-columns: 1fr; gap: 6px; padding: 16px 20px; }
  .compare-label { font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text-muted); }
  .compare-row > div:not(.compare-label) { padding-left: 12px; }
  .compare-head > div:not(.compare-label) { padding-left: 0; }
}
</style>
