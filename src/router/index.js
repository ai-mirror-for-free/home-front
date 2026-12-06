import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import ForgotPassword from '../views/ForgotPassword.vue'
import UserProfile from '../views/UserProfile.vue'
import Models from '../views/Models.vue'
import Pricing from '../views/Pricing.vue'
import ApiPlans from '../views/ApiPlans.vue'
import BillingRules from '../views/BillingRules.vue'
import Invite from '../views/Invite.vue'
import Feedback from '../views/Feedback.vue'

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
    path: '/models',
    name: 'Models',
    component: Models
  },
  {
    path: '/pricing',
    name: 'Pricing',
    component: Pricing
  },
  {
    // API 套餐 + 在线体验合并成一页，与「个人中心」同级
    path: '/plans-api',
    name: 'ApiPlans',
    component: ApiPlans
  },
  {
    // 老的「套餐介绍」页已并入定价方案，保留路径做重定向（收藏夹 / 搜索引擎快照）
    path: '/plans',
    redirect: (to) => (to.hash === '#api' ? { path: '/plans-api' } : { path: '/pricing' })
  },
  {
    // 老的体验中心已并入 API 套餐页的「在线体验」
    path: '/experience',
    redirect: { path: '/plans-api', query: { tab: 'experience' } }
  },
  {
    path: '/billing-rules',
    name: 'BillingRules',
    component: BillingRules
  },
  {
    path: '/invite',
    name: 'Invite',
    component: Invite,
    meta: { requiresAuth: true }
  },
  {
    path: '/feedback',
    name: 'Feedback',
    component: Feedback,
    meta: { requiresAuth: true }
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
