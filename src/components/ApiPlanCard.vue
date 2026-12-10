<template>
  <div class="plan-card">
    <!--
      购买入口放卡片最顶部，两个按钮对应后台两个**独立**配置：
        淘宝购买 → admin「配置管理 → 淘宝链接」(tbUrl)
        立即购买 → admin「配置管理 → 发卡网址」(fakaUrl)
      哪个没配就只显示另一个；都配了就是并排两个。
    -->
    <div class="plan-actions">
      <a
        v-if="plan.taobaoUrl"
        :href="plan.taobaoUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="plan-btn btn btn-outline"
      >
        淘宝购买
      </a>
      <a
        v-if="fakaUrl"
        :href="fakaUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="plan-btn btn btn-primary"
      >
        立即购买
      </a>
    </div>

    <div class="plan-header">
      <div class="plan-icon" :style="{ background: plan.iconBg }">
        <img v-if="plan.iconSrc" :src="plan.iconSrc" :alt="plan.subtitle" />
        <span v-else>{{ plan.icon }}</span>
      </div>
      <div>
        <h3 class="plan-title">{{ plan.subtitle }}</h3>
      </div>
    </div>

    <div class="plan-divider"></div>

    <ul class="plan-features">
      <li v-for="f in plan.features" :key="f.text" class="plan-feature" :class="{ disabled: !f.included }">
        <svg v-if="f.included" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="check-icon"><polyline points="20 6 9 17 4 12"/></svg>
        <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="x-icon"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        <span>{{ f.text }}</span>
      </li>
    </ul>

    <!-- 可选脚注（例：定价页给 API 卡挂「查看详情 / 在线体验」） -->
    <div v-if="$slots.footer" class="plan-footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup>
// 套餐卡：定价方案（Claude 镜像）与 API 套餐页共用，避免两处各写一份卡片与样式
defineProps({
  plan: { type: Object, required: true },
  fakaUrl: { type: String, default: '' }
})
</script>

<style scoped>
.plan-card {
  background: #FFFFFF;
  border: 1.5px solid var(--color-primary);
  border-radius: var(--radius-xl);
  padding: 48px;
  position: relative;
  width: 100%;
  max-width: 560px;
  box-shadow: var(--shadow-medium);
  transition: all var(--transition);
  text-align: left;
  display: flex;
  flex-direction: column;
  height: 100%;
}
.plan-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(139,115,85,0.15);
}

.plan-header { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; }
.plan-icon { width: 64px; height: 64px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 32px; background: var(--color-bg-accent); flex-shrink: 0; }
/* 品牌图标（Anthropic / OpenRouter 官方 mark）：单色深灰，尺寸略小于图标框以留白 */
.plan-icon img { width: 34px; height: 34px; display: block; object-fit: contain; }
/* 不再显示「VIP」：卡片唯一主标题就是套餐名（原副标题升为主标题） */
.plan-title {
  font-family: var(--font-display);
  font-size: clamp(1.4rem, 2.2vw, 1.75rem);
  font-weight: 500;
  color: var(--color-text-primary);
  margin: 0;
  line-height: 1.3;
  letter-spacing: -0.01em;
}

/* 两个购买入口并排，等宽；只有一个时自然占满 */
.plan-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.plan-btn {
  flex: 1;
  justify-content: center;
  text-decoration: none;
  padding: 16px;
  font-size: 1rem;
  display: inline-flex;
  align-items: center;
}

.plan-divider { height: 1px; background: var(--color-border-light); margin-bottom: 24px; }
.plan-features { list-style: none; display: flex; flex-direction: column; gap: 14px; padding: 0; margin: 0; }
.plan-feature { display: flex; align-items: center; gap: 12px; font-size: 0.98rem; color: var(--color-text-primary); }
.plan-feature.disabled { color: var(--color-text-muted); }
.check-icon { color: var(--color-accent); flex-shrink: 0; }
.x-icon { color: var(--color-text-muted); flex-shrink: 0; opacity: 0.5; }

/* 脚注贴在卡底，两卡并列时即使 features 条数不同也底部对齐 */
.plan-footer {
  margin-top: auto;
  padding-top: 24px;
  border-top: 1px solid var(--color-border-light);
  display: flex;
  justify-content: center;
  font-size: 0.9rem;
}

@media (max-width: 900px) {
  .plan-card { max-width: 100%; padding: 36px 28px; }
}
</style>
