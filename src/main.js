import { head } from './seo.js'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
// 自托管 Anthropic Sans/Serif 的 @font-face（D-115，替代原 Google Fonts 外链）
import './styles/fonts-anthropic.css'
import './styles/global.css'

const app = createApp(App)
router.afterEach((to, from, failure) => {
  if (failure) return
  document.head.querySelectorAll("[data-portal-seo]").forEach(node => node.remove())
  const template = document.createElement("template")
  template.innerHTML = head(to.path.replace(/\/+$/, "") || "/")
  for (const tag of template.content.children) tag.dataset.portalSeo = ""
  document.head.append(template.content)
})
app.use(router)
app.mount('#app')
