<template>
  <!--
    购买入口（页面级独立组件，不再塞进每张价格卡里重复两次）。
    两个按钮对应后台两个**互相独立**的配置：
      淘宝购买 → 配置管理 → 淘宝链接（tbUrl）
      立即购买 → 配置管理 → 发卡网址（fakaUrl）
    哪个没配就只显示另一个；都没配则整块不渲染。
  -->
  <div v-if="taobaoUrl || fakaUrl" class="purchase-actions">
    <a
      v-if="taobaoUrl"
      :href="taobaoUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="purchase-btn btn btn-outline"
    >
      淘宝购买
    </a>
    <a
      v-if="fakaUrl"
      :href="fakaUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="purchase-btn btn btn-outline"
    >
      立即购买
    </a>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { getPurchaseLinks } from '@/api/siteLinks'

const taobaoUrl = ref('')
const fakaUrl = ref('')

onMounted(async () => {
  try {
    const links = await getPurchaseLinks()
    taobaoUrl.value = links.taobaoUrl || ''
    fakaUrl.value = links.fakaUrl || ''
  } catch (e) {
    console.warn('获取购买链接失败，按钮不显示:', e.message)
  }
})
</script>

<style scoped>
.purchase-actions {
  display: flex;
  justify-content: center;
  gap: 14px;
  margin: 28px auto 0;
  max-width: 440px;
}

.purchase-btn {
  flex: 1;
  justify-content: center;
  text-decoration: none;
  padding: 15px 28px;
  font-size: 1rem;
  display: inline-flex;
  align-items: center;
}

@media (max-width: 600px) {
  .purchase-actions {
    flex-direction: column;
    max-width: 100%;
  }
}
</style>
