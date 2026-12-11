import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import ForgotPassword from '../views/ForgotPassword.vue'
import UserProfile from '../views/UserProfile.vue'
import Models from '../views/Models.vue'
import Pricing from '../views/Pricing.vue'
import BillingRules from '../views/BillingRules.vue'
import { consoleModelsUrl } from '../lib/consoleUrl'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: ForgotPassword
  },
  {
    path: '/profile',
    name: 'UserProfile',
    component: UserProfile,
    meta: { requiresAuth: true }
  },
  {
    // 模型广场已迁到 api-console（D-097 第 8 条，2026-12 落地，免登录）。
    // 门户这一页不再展示，只做外站跳转；老链接/收藏/搜索引擎快照仍然能到。
    // component 保留作兜底（跳转被浏览器拦时仍能渲染旧页，不会白屏）。
    path: '/models',
    name: 'Models',
    component: Models,
    beforeEnter() {
      window.location.replace(consoleModelsUrl())
      return false
    }
  },
  {
    path: '/pricing',
    name: 'Pricing',
    component: Pricing
  },
  {
    // 「API 套餐」页已下线（D-099 起改由个人中心兑换激活码 + api-console 自助管理）。
    // 路径保留做重定向：外部链接、收藏夹、搜索引擎快照仍会打这个地址。
    path: '/plans-api',
    redirect: { path: '/profile' }
  },
  {
    // 老的「套餐介绍」页已并入定价方案，保留路径做重定向（收藏夹 / 搜索引擎快照）
    path: '/plans',
    redirect: (to) => (to.hash === '#api' ? { path: '/profile' } : { path: '/pricing' })
  },
  {
    // 老的体验中心已下线：试 key 改在 api-console 的「在线体验」（D-099）
    path: '/experience',
    redirect: { path: '/profile' }
  },
  {
    path: '/billing-rules',
    name: 'BillingRules',
    component: BillingRules
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 添加路由守卫检查用户权限
router.beforeEach((to, from, next) => {
  if (to.matched.some(record => record.meta.requiresAuth)) {
    // 检查普通用户认证
    const token = localStorage.getItem('token')
    if (!token || token === undefined) {
      // 没有 token：跳登录页，并带上原目标路径，登录成功后回跳（见 Login.vue handleLogin）
      next({ path: '/login', query: { redirect: to.fullPath } })
    } else {
      // 如果有 token，继续
      next()
    }
  } else {
    next()
  }
})

export default router
