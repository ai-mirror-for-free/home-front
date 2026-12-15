# ChatKeeper 门户站（home-front）

Vue 3 + Vite 单页应用：注册 / 登录 / 个人中心 / 模型广场 / 定价方案 / 计费规则。
后端接口全部走 `/api`（lobeai 门户服务）与 `/api/v1`（claude_agent）。

## 本地开发

```bash
npm install
npm run dev     # http://0.0.0.0:5180，/api 代理到本机各测试服务
npm run build   # 产物输出到 dist/
```

端口与代理说明见 `vite.config.js`（端口固定 5180，见 D-072）。

## 目录结构

```
src/
├── api/            # 接口封装（register / reset-password / notice / siteLinks / admin）
├── components/     # 导航、页脚、公告弹窗、套餐卡、购买入口、悬浮图标、运行时守卫
├── composables/    # 公告状态
├── lib/            # 小工具（consoleUrl）
├── router/         # 路由与登录守卫
├── stores/         # 用户状态（localStorage 持久化）
├── styles/         # 全局样式 + 自托管字体（Anthropic Sans/Serif，D-115）
├── utils/          # token 续期、登录限流文案
└── views/          # 首页 / 登录 / 注册 / 找回密码 / 个人中心 / 模型广场 / 定价 / 计费规则
```

## 部署

前端产物由代码服务器 `npm run build` 后 `rsync` 到 A 端站点目录：

- 目标：`/opt/1panel/www/sites/www.yang-sjq.cn/index/dist/`
- **只推 `dist/`，不要推 `index/`**（同级还有 `BingSiteAuth.xml`、`404.html`，`--delete` 会误删）
- A 端不装 node_modules，不在服务器上 build

管理员后台不在这里，见独立仓 `home-admin`。
