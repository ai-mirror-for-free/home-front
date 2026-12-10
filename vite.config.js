import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

// 本地测试时可用环境变量把 /api/v1 指向本地 claude_agent（默认线上域名，生产构建不读这个配置）
const CLAUDE_AGENT_TARGET = process.env.CLAUDE_AGENT_PROXY || 'https://chat.yang-sjq.cn'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    // 本地测试固定端口（D-072）：claude_web 已占用 5173，门户站不能再撞过去。
    // 仅 dev server 生效，npm run build 产物不读这里，不影响线上。
    port: 5180,
    host: true, // 0.0.0.0：宿主机 Chrome 走 http://192.168.28.13:5180/
    proxy: {
      // OpenWebUI 服务器，保持路径不变
      '/api/v1': {
        target: CLAUDE_AGENT_TARGET,
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path
      },
      // 模型广场定价：线上由 nginx `location /api/pricing → :25142`（new-api）直出，
      // 本地没有这段 nginx，必须自己代理，否则 /models 空列表。
      // 必须排在通用 '/api' 之前：vite 按声明顺序匹配，长前缀要放前面。
      '/api/pricing': {
        target: 'http://127.0.0.1:25142',
        changeOrigin: true,
        secure: false
      },
      // LobeAI API - 用户注册和验证接口
      '/api': {
        target: 'http://localhost:25141',
        changeOrigin: true,
        secure: false
      },
    }
  }
})
