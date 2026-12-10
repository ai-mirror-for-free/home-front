<template>
  <Teleport to="body">
    <Transition name="ann-fade">
      <div v-if="state.open" class="ann-overlay" @click.self="close">
        <div class="ann-card" :class="{ 'ann-mobile': isMobile }">
          <div class="ann-header">
            <div class="ann-head-text">
              <h2 class="ann-title">{{ title }}</h2>
              <p v-if="subtitle" class="ann-subtitle">{{ subtitle }}</p>
            </div>
            <button class="ann-close" @click="close" aria-label="关闭">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>

          <!-- 视图 1：大字报（最新一条） -->
          <div v-if="state.view === 'latest'" class="ann-body">
            <div class="ann-content" v-html="renderedLatest"></div>
            <div class="ann-footer">
              <button v-if="hasHistory" class="btn btn-outline" @click="openList">查看全部公告</button>
              <button class="btn btn-primary" @click="close">确定</button>
            </div>
          </div>

          <!-- 视图 2：全部公告（列表） -->
          <div v-else-if="state.view === 'list'" class="ann-body">
            <ul class="ann-list">
              <li v-for="item in state.items" :key="item.hash">
                <button class="ann-item" @click="openDetail(item)">
                  <span class="ann-dot" :class="`ann-dot-${item.type || 'default'}`"></span>
                  <span class="ann-item-main">
                    <span class="ann-item-preview">{{ preview(item.content) }}</span>
                    <time class="ann-item-time">{{ fmt(item.time) }}</time>
                  </span>
                </button>
              </li>
            </ul>
            <p v-if="!state.items.length" class="ann-empty">暂无公告</p>
            <div class="ann-footer">
              <button class="btn btn-primary" @click="close">关闭</button>
            </div>
          </div>

          <!-- 视图 3：详情 -->
          <div v-else class="ann-body">
            <div class="ann-detail-meta" v-if="state.selected">
              发布于 {{ fmt(state.selected.time) }}
            </div>
            <div class="ann-content" v-html="renderedSelected"></div>
            <div class="ann-footer">
              <button class="btn btn-outline" @click="backToList">返回列表</button>
              <button class="btn btn-primary" @click="close">关闭</button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { marked } from 'marked'
import { useAnnouncements } from '@/composables/useAnnouncements'

marked.setOptions({ breaks: true, gfm: true })

const { state, maybeAutoShow, maybeOpenFromUrl, openList, openDetail, backToList, close } = useAnnouncements()

const isMobile = ref(false)
const checkMobile = () => { isMobile.value = window.innerWidth <= 768 }

const hasHistory = computed(() => state.items.length > 1)

const title = computed(() => ({
  latest: '公告通知',
  list: '全部公告',
  detail: '公告详情',
}[state.view] || '公告'))

const subtitle = computed(() => (
  state.view === 'list' && state.items.length ? `共 ${state.items.length} 条` : ''
))

function render(md) {
  if (!md) return ''
  return marked.parse(String(md))
}

const renderedLatest = computed(() => render(state.latest && state.latest.content))
const renderedSelected = computed(() => render(state.selected && state.selected.content))

function preview(md) {
  const text = String(md || '')
    .replace(/[#*_>`~\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > 60 ? `${text.slice(0, 60)}…` : text
}

function fmt(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  })
}

onMounted(async () => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
  // 深链（来自 claude_web 公告条的「查看详情」）优先于大字报
  const opened = await maybeOpenFromUrl()
  if (!opened) maybeAutoShow()
})

onUnmounted(() => window.removeEventListener('resize', checkMobile))
</script>

<style scoped>
.ann-overlay {
  position: fixed;
  inset: 0;
  background: rgba(24, 22, 20, 0.45);
  backdrop-filter: blur(2px);
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.ann-card {
  width: min(680px, 100%);
  max-height: min(80vh, 720px);
  display: flex;
  flex-direction: column;
  background: var(--color-bg-primary, #FDFCFB);
  border: 1px solid var(--color-border-light, #E8E4DD);
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(24, 22, 20, 0.18);
  overflow: hidden;
}
.ann-mobile { width: 100%; max-height: 82vh; border-radius: 16px 16px 0 0; align-self: flex-end; margin-bottom: -24px; }
.ann-overlay:has(.ann-mobile) { align-items: flex-end; padding: 0; }

.ann-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 20px 24px 14px;
  border-bottom: 1px solid var(--color-border-light, #E8E4DD);
}
.ann-head-text { flex: 1; min-width: 0; }
.ann-title { font-size: 1.05rem; font-weight: 600; margin: 0; color: var(--color-text-primary, #2D2D2D); }
.ann-subtitle { margin: 4px 0 0; font-size: .8rem; color: var(--color-text-muted, #8A857D); }
.ann-close {
  flex-shrink: 0;
  width: 32px; height: 32px;
  border: none; background: transparent;
  border-radius: 8px; cursor: pointer;
  color: var(--color-text-muted, #8A857D);
  display: grid; place-items: center;
}
.ann-close:hover { background: rgba(45, 45, 45, .06); color: var(--color-text-primary, #2D2D2D); }

.ann-body { padding: 18px 24px 20px; overflow-y: auto; flex: 1; }
.ann-content { font-size: .92rem; line-height: 1.75; color: var(--color-text-secondary, #4A4A4A); }
.ann-content :deep(h1),
.ann-content :deep(h2),
.ann-content :deep(h3) {
  font-size: 1rem;
  margin: 0 0 .5em;
  color: var(--color-text-primary, #2D2D2D);
}
.ann-content :deep(p) { margin: 0 0 .75em; }
.ann-content :deep(ul),
.ann-content :deep(ol) { padding-left: 1.25em; margin: 0 0 .75em; }
.ann-content :deep(a) { color: var(--color-accent, #8B7355); }
.ann-detail-meta { font-size: .78rem; color: var(--color-text-muted, #8A857D); margin-bottom: 12px; }

.ann-list { list-style: none; margin: 0; padding: 0; }
.ann-item {
  width: 100%;
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px 8px;
  border: none;
  border-bottom: 1px solid var(--color-border-light, #E8E4DD);
  background: transparent;
  cursor: pointer;
  text-align: left;
}
.ann-item:hover { background: rgba(45, 45, 45, .03); }
.ann-item-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.ann-item-preview {
  font-size: .9rem;
  color: var(--color-text-primary, #2D2D2D);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ann-item-time { font-size: .75rem; color: var(--color-text-muted, #8A857D); }
.ann-dot { width: 8px; height: 8px; border-radius: 50%; margin-top: 6px; flex-shrink: 0; background: #B9B4AB; }
.ann-dot-ongoing { background: #4C86D9; }
.ann-dot-success { background: #46A46C; }
.ann-dot-warning { background: #D9A44C; }
.ann-dot-error { background: #D9605A; }
.ann-empty { text-align: center; color: var(--color-text-muted, #8A857D); font-size: .9rem; padding: 24px 0; }

.ann-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 16px;
}
.ann-footer .btn { height: 36px; padding: 0 18px; font-size: .88rem; }

.ann-fade-enter-active, .ann-fade-leave-active { transition: opacity .18s ease; }
.ann-fade-enter-from, .ann-fade-leave-to { opacity: 0; }
</style>
