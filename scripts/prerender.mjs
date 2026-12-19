import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory, createRouter } from 'vue-router'
import { accounts, pages, origin, head } from '../src/seo.js'

const shell = await readFile('dist/index.html', 'utf8')
const paths = Object.keys(pages)
await build({
  build: {
    ssr: 'scripts/views.js',
    outDir: 'node_modules/.vite/portal-ssg',
    emptyOutDir: true
  }
})
const views = await import('../node_modules/.vite/portal-ssg/views.js')
for (const path of [...paths, ...accounts]) {
  let body = ''
  if (pages[path]) {
    const view = views[pages[path][0]]
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/:pathMatch(.*)*', component: view }]
    })
    const app = createSSRApp({ render: () => [h(view), h(views.Footer)] }).use(router)
    await router.push(path)
    body = await renderToString(app)
    if (!body.includes('<h1')) throw Error('缺少正文 ' + path)
  }
  const metadata = head(path).replace(/<(title|meta|link|script)\b/g, '<$1 data-portal-seo')
  const html = shell.replace('</head>', () => metadata + '</head>')
    .replace('<div id="app"></div>', () => `<div id="app">${body}</div>`)
  await mkdir('dist' + path, { recursive: true })
  await writeFile(`dist${path}/index.html`, html)
}
await writeFile('dist/robots.txt', `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`)
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>
`)
