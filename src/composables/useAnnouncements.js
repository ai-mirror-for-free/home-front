/**
 * 公告状态（门户全局单例）
 *
 * 一个组件三个视图（latest 大字报 / list 全部公告 / detail 详情），
 * 首次进站弹 latest，导航「公告」入口直接打开 list。
 * 设计决策见 deploy/decisions/decisions.md D-087。
 *
 * 为什么用模块级 reactive 而不是 pinia/props：
 *   App.vue 要挂弹窗（全站唯一），AppNav.vue 要放入口，两者是兄弟组件；
 *   公告只是"一个弹窗的开关"，不值得引入 store 或事件总线。
 */
import { reactive } from 'vue'
import { getAnnouncements, ackNotice } from '@/api/notice'

const GUEST_ACK_KEY = 'notice_ack_hash'
// 验收开关：URL 带 ?notice_debug=1 时后端返回 debug（仅 dev 环境或管理员生效），
// 前端据此跳过已读上报，方便反复看公告（D-087）
const FORCE_DEBUG = new URLSearchParams(window.location.search).get('notice_debug') === '1'

const state = reactive({
  loaded: false,
  loading: false,
  enabled: false,
  latest: null,      // {hash, content, time, type}
  items: [],         // 历史列表（已发布，倒序）
  seen: [],          // 已关闭过的 hash（登录用户来自服务端）
  debug: FORCE_DEBUG,
  open: false,
  view: 'latest',    // latest | list | detail
  selected: null,    // detail 视图里的条目
})

function guestAcked(hash) {
  try {
    return localStorage.getItem(GUEST_ACK_KEY) === hash
  } catch (_) {
    return false
  }
}

function setGuestAcked(hash) {
  try {
    localStorage.setItem(GUEST_ACK_KEY, hash)
  } catch (_) {
    /* 隐私模式/存储禁用：忽略，最多下次再弹 */
  }
}

/** 该 hash 是否已被关闭过（debug 模式一律当未读，方便反复验收） */
function isAcked(hash) {
  if (!hash) return true
  if (state.debug) return false
  if (state.seen.includes(hash)) return true
  return guestAcked(hash)
}

async function load(force = false) {
  if (state.loading) return
  if (state.loaded && !force) return
  state.loading = true
  try {
    const data = await getAnnouncements(FORCE_DEBUG)
    if (!data) return
    state.enabled = !!data.enabled
    state.latest = data.latest && data.latest.content ? data.latest : null
    state.items = Array.isArray(data.items) ? data.items : []
    state.seen = Array.isArray(data.seen_hashes) ? data.seen_hashes : []
    state.debug = !!data.debug
    state.loaded = true
  } finally {
    state.loading = false
  }
}

/**
 * 深链：`/?notice=<hash>` 由 `claude_web` 公告条的「查看详情」打开。
 * 命中该条 → 直接开详情；hash 对不上（公告被改过）→ 退化为打开列表。
 * 深链打开**不算已读**（与列表点开一致，D-088 第 5 条）。
 */
async function maybeOpenFromUrl() {
  let hash = ''
  try {
    hash = new URLSearchParams(window.location.search).get('notice') || ''
  } catch (_) {
    return false
  }
  if (!hash) return false
  await load()
  if (!state.enabled) return false
  const item = state.items.find((i) => i.hash === hash)
  if (item) {
    openDetail(item)
    // openDetail 只切视图（设计给"列表里点条目"用，那时弹窗已开），深链必须自己打开弹窗
    state.open = true
    return true
  }
  if (state.items.length) {
    openList()
    return true
  }
  return false
}

/** 首次进站：最新一条没关过 → 弹大字报（延迟 500ms，避让首屏渲染） */
async function maybeAutoShow() {
  await load()
  if (!state.enabled || !state.latest) return
  if (isAcked(state.latest.hash)) return
  setTimeout(() => {
    // 用户已经自己点开「公告」列表了就不再抢
    if (!state.open) {
      state.view = 'latest'
      state.selected = null
      state.open = true
    }
  }, 500)
}

function openLatest() {
  state.selected = null
  state.view = 'latest'
  state.open = true
}

function openList() {
  if (!state.enabled) return
  state.selected = null
  state.view = 'list'
  state.open = true
}

function openDetail(item) {
  state.selected = item
  state.view = 'detail'
}

function backToList() {
  state.selected = null
  state.view = 'list'
}

/** 关闭弹窗 = 显式确认（D-087）：记已读，跨站跨设备一次性 */
async function close() {
  state.open = false
  state.selected = null
  if (state.view === 'list' || state.view === 'detail') {
    // 列表/详情是用户主动查看，不算已读（D-087 第 5 条）
    state.view = 'latest'
    return
  }
  const hash = state.latest && state.latest.hash
  if (!hash) return
  if (state.debug) return
  // 乐观更新：先本地记，接口失败不回滚
  if (!state.seen.includes(hash)) state.seen.push(hash)
  setGuestAcked(hash)
  await ackNotice(hash, 'portal')
}

export function useAnnouncements() {
  return {
    state,
    load,
    maybeAutoShow,
    maybeOpenFromUrl,
    openLatest,
    openList,
    openDetail,
    backToList,
    close,
    isAcked,
  }
}
