// Assertions on the built site in dist/, one per requirement that a file can show: change 086's
// unprefixed (R6…), later changes' prefixed with their number (089-R4…).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { redirects } from './redirects.mjs'

const read = (path) => readFileSync(join('dist', path), 'utf8')
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
const files = walk('dist')
const pages = files.filter((path) => path.endsWith('.html'))
const text = files.filter((path) => /\.(html|js|css|json|xml|webmanifest|txt)$/.test(path))

let failed = 0
const check = (req, ok, what) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${req} ${what}`)
  if (!ok) failed += 1
}

// R6: the GraphX post's images and the COVID post's Tableau embed.
const graphx = read('generating-descendant-table-using-spark-graph-x/index.html')
for (const img of ['/img/descendant-1.png', '/img/descendant-2.png']) {
  check('R6', graphx.includes(`src="${img}"`) && existsSync(join('dist', img)), `${img} referenced and present`)
}
check(
  'R6',
  read('tracking-covid-19-cost-of-assistance-in-the-philippines/index.html').includes(
    '<iframe src="https://public.tableau.com/views/PhilippinesCOVID19CostofAssistance/Dashboard',
  ),
  'Tableau iframe present',
)

// R7: the react-live block is a static, highlighted code block, and no React ships anywhere.
const alive = read('this-blog-site-is-alive/index.html')
check(
  'R7',
  /<pre class="astro-code[^"]*"[^>]*data-language="js"[\s\S]*>render</.test(alive),
  'live demo is a js code block',
)
check('R7', !/<script(?! type="application\/ld\+json")/.test(alive), 'live demo page ships no script')
check('R7', !files.some((path) => /react/i.test(path)), 'no React bundle in dist/')

// The redesign: the contact page is gone, and Netlify sends its two URLs home.
check('redesign', !existsSync('dist/contact') && !existsSync('dist/success'), 'no contact or success page')
for (const from of ['/contact', '/success']) {
  check(
    'redesign',
    redirects.some((r) => r.from === from && r.to === '/' && r.status === 301),
    `${from} redirects home in netlify.toml`,
  )
}

// R9: the kill switch for the old service worker, and no new worker registered.
check('R9', existsSync('dist/sw.js') && read('sw.js').includes('registration.unregister()'), 'sw.js unregisters itself')
check(
  'R9',
  !text.some((path) => readFileSync(path, 'utf8').includes('serviceWorker.register')),
  'nothing registers a worker',
)

// R10: head tags on every page, JSON-LD by page type, and the sitemap.
for (const page of pages) {
  const html = readFileSync(page, 'utf8')
  const tags = ['property="og:title"', 'name="twitter:card"', 'rel="canonical"', 'application/ld+json', '<title>']
  check(
    'R10',
    tags.every((tag) => html.includes(tag)),
    `${page} has title, OG, Twitter, canonical, JSON-LD`,
  )
}
check('R10', read('index.html').includes('"@type":"WebSite"'), 'index has WebSite JSON-LD')
check('R10', alive.includes('"@type":"BlogPosting"'), 'posts have BlogPosting JSON-LD')
check('R10', existsSync('dist/sitemap-index.xml'), 'sitemap-index.xml generated')
check('R10', read('robots.txt').includes('/sitemap-index.xml'), 'robots.txt points at sitemap-index.xml')

// R11: no analytics or consent manager left behind.
const banned = /UA-141571270|googletagmanager|google-analytics|metomic|Manage Cookies/i
const leaks = text.filter((path) => banned.test(readFileSync(path, 'utf8')))
check('R11', leaks.length === 0, `no GA or Metomic${leaks.length ? `: ${leaks.join(', ')}` : ''}`)

// R13: the web manifest, with icons that exist.
const manifest = JSON.parse(read('manifest.webmanifest'))
check('R13', manifest.name === 'James Faeldon' && manifest.start_url === '/', 'manifest name and start_url')
check(
  'R13',
  manifest.icons.length === 2 && manifest.icons.every((icon) => existsSync(join('dist', icon.src))),
  'manifest icons present',
)

// 089-R4: the site links to and names its pages by the trailing-slash URL Netlify serves, the one
// the sitemap lists, never the plain form it 301s.
const sitemap = new Set([...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))
for (const page of pages) {
  const html = readFileSync(page, 'utf8')
  const plain = [...html.matchAll(/href="(\/[^"#?]*)"/g)]
    .map((m) => m[1])
    .filter((href) => href !== '/' && !href.endsWith('/') && !href.split('/').pop().includes('.'))
  check('089-R4', plain.length === 0, `${page} links only to slash URLs${plain.length ? `: ${plain.join(', ')}` : ''}`)
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? ''
  const ogUrl = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1]
  check(
    '089-R4',
    canonical.endsWith('/') && ogUrl === canonical && sitemap.has(canonical),
    `${page} canonical ${canonical} ends in /, matches og:url and is in the sitemap`,
  )
}

// 089-R7: excerpts leave out link-only and italic-only paragraphs.
const index = read('index.html')
check(
  '089-R7',
  !index.includes('Github Project') && !index.includes('I first wrote'),
  'index excerpts skip link and note lines',
)

// The redesign: the home page lists every post, and only a post's outline ships a script.
const scripted = pages.filter((path) => {
  const html = readFileSync(path, 'utf8')
  return /<script(?! type="application\/ld\+json")/.test(html) && !html.includes('aria-label="On this page"')
})
check('redesign', scripted.length === 0, `no page without an outline ships a script ${scripted.join(', ')}`)
const postPages = pages.filter((path) => readFileSync(path, 'utf8').includes('"@type":"BlogPosting"'))
const listed = [...index.matchAll(/<article\b/g)]
check(
  'redesign',
  postPages.length > 0 && listed.length === postPages.length,
  `index lists all ${postPages.length} posts`,
)
for (const id of ['posts', 'projects']) check('redesign', index.includes(`id="${id}"`), `index has #${id}`)

// 090-R: every breadcrumb names its page by the slash URL too, and post headings keep the ids deep
// links point at, without the Gatsby permalink icon the site dropped.
for (const page of pages) {
  const html = readFileSync(page, 'utf8')
  const crumbs = [...html.matchAll(/"@type":"BreadcrumbList"[\s\S]*?<\/script>/g)].flatMap((m) =>
    [...m[0].matchAll(/"@id":"([^"]+)"/g)].map((id) => id[1]),
  )
  const plain = crumbs.filter((id) => !id.endsWith('/'))
  check(
    '090-R',
    crumbs.length > 0 && plain.length === 0,
    `${page} breadcrumb @ids end in /${plain.length ? `: ${plain.join(', ')}` : ''}`,
  )
  check('090-R', !html.includes('class="anchor"'), `${page} has no heading permalink icon`)
  if (!/class="post-content[ "]/.test(html)) continue
  const bare = [...html.matchAll(/<h[2-6]\b[^>]*>/g)].map((m) => m[0]).filter((tag) => !/\bid="[^"]+"/.test(tag))
  check('090-R', bare.length === 0, `${page} post headings all have ids${bare.length ? `: ${bare.join(' ')}` : ''}`)
}

console.log(failed ? `${failed} check(s) failed` : 'all checks passed')
process.exit(failed ? 1 : 0)
