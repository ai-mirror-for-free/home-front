import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
// 自托管 Anthropic Sans/Serif 的 @font-face（D-115，替代原 Google Fonts 外链）
import './styles/fonts-anthropic.css'
import './styles/global.css'

const app = createApp(App)
app.use(router)
app.mount('#app')
