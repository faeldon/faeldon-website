// Fails when a URL the live site has served has neither a page in dist/ nor a permanent redirect in
// netlify.toml to one that does.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { plain, redirects } from './redirects.mjs'

const expected = readFileSync(new URL('./expected-urls.txt', import.meta.url), 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'))

const built = (path) => existsSync(join('dist', path, 'index.html'))
const redirected = (path) => redirects.some((r) => r.from === plain(path) && r.status === 301 && built(r.to))

const moved = expected.filter((path) => !built(path) && redirected(path))
const missing = expected.filter((path) => !built(path) && !redirected(path))

for (const path of moved) console.log(`redirected: ${path}`)
for (const path of missing) console.error(`missing: ${path}`)
console.log(`${expected.length - missing.length}/${expected.length} published URLs present in dist/ or redirected`)
process.exit(missing.length ? 1 : 0)
