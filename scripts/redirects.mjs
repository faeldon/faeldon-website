// The redirects in netlify.toml, as { from, to, status }, paths without their trailing slash.
import { readFileSync } from 'node:fs'

export const plain = (path) => path.replace(/(.)\/$/, '$1')

export const redirects = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8')
  .split('[[redirects]]')
  .slice(1)
  .map((block) => ({
    from: plain(block.match(/^\s*from = "([^"]+)"/m)?.[1] ?? ''),
    to: plain(block.match(/^\s*to = "([^"]+)"/m)?.[1] ?? ''),
    status: Number(block.match(/^\s*status = (\d+)/m)?.[1]),
  }))
