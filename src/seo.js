export const origin = 'https://www.chat-keeper.com'
export const pages = {
  '/': ['Home', 'ChatKeeper - Claude 国内网页版与大模型 API 服务', '了解 Claude 网页镜像与大模型 API 的区别，查看可用模型、套餐和计费规则。'],
  '/models': ['Models', 'Claude、GPT、Gemini 模型广场与能力介绍 - ChatKeeper', '按系列浏览大模型，查看模型介绍与能力标签，选取适合应用的 API 模型。'],
  '/pricing': ['Pricing', 'Claude 网页版套餐与 API 服务价格 - ChatKeeper', '比较 Claude 网页版与 API 套餐的使用方式、额度和购买入口，了解如何兑换套餐。'],
  '/billing-rules': ['BillingRules', '大模型 API Token 计费规则与费用说明 - ChatKeeper', '查看 API 密钥、Token 用量和 Claude 网页镜像额度的计费说明，了解两种服务如何扣费。']
}
export const accounts = ['/login', '/register', '/forgot-password', '/profile']

// 仅拼接本文件内的固定文案，绝不将访问者提供的路径或查询参数写入 HTML。
export function head(path) {
  const page = Object.hasOwn(pages, path) && pages[path]
  if (!page) return '<title>ChatKeeper 账户</title><meta name="robots" content="noindex">'
  const [, title, description] = page
  const url = origin + path
  const image = 'https://pages.chat-keeper.com/assets/og.jpg'
  const schema = {
    '@context': 'https://schema.org', '@type': path === '/' ? 'WebSite' : 'WebPage',
    name: path === '/' ? 'ChatKeeper' : title, url, description, inLanguage: 'zh-CN'
  }
  return `<title>${title}</title>
    <link rel="canonical" href="${url}">
    <meta name="description" content="${description}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="ChatKeeper">
    <meta property="og:locale" content="zh_CN">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${image}">
    <script type="application/ld+json">${JSON.stringify(schema)}</script>`
}
