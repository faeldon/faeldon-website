import { getCollection, type CollectionEntry } from 'astro:content'
import kebabCase from 'lodash/kebabCase'

export type Post = CollectionEntry<'posts'>

// A post's URL is derived exactly as gatsby-node.js derived it: the frontmatter slug, else the
// title, through lodash's kebabCase. Published URLs depend on this; don't approximate it.
export const postSlug = (post: Post) => kebabCase(post.data.slug ?? post.data.title)

// Paths end in `/`: Netlify serves each page there and 301s the plain form, so links and
// canonicals use this form to skip the redirect. check:dist fails the build on one without it.
export const postPath = (post: Post) => `/${postSlug(post)}/`

export const categoryPath = (category: string) => `/categories/${kebabCase(category)}/`

// Newest first, as every allMdx query sorted.
export const getSortedPosts = async () =>
  (await getCollection('posts')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())

// Plain text of an MDX body, for excerpts and reading time.
const plainText = (body: string) =>
  body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

// A paragraph that is only a link ("[Github Project](…)") or one italic span covering the whole
// paragraph (an editor's note or a caption) says nothing about the post, so excerpts leave it out.
const isAside = (paragraph: string) => /^\[[^\]]*\]\([^)]*\)$/.test(paragraph) || /^\*[^*]+\*$/.test(paragraph)

// Like Gatsby's excerpt(pruneLength: 200): cut at a word boundary, then an ellipsis.
export const excerpt = (body: string, pruneLength = 200) => {
  const paragraphs = body.split(/\n\s*\n/).map((paragraph) => paragraph.trim())
  const text = plainText(paragraphs.filter((paragraph) => !isAside(paragraph)).join('\n\n'))
  if (text.length <= pruneLength) return text
  const cut = text.slice(0, pruneLength + 1)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

// Gatsby's timeToRead: words outside code at 265 a minute, rounded, never 0.
export const timeToRead = (body: string) =>
  Math.max(1, Math.round(plainText(body.replace(/`[^`]*`/g, ' ')).split(' ').length / 265))

// What the home page says under a post's title: its written summary, else its opening words.
export const summaryOf = (post: Post) => post.data.summary ?? excerpt(post.body ?? '')

// "December 28, 2026", or "Dec 28" where the year is already shown. Frontmatter dates are UTC midnight.
export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
export const formatDay = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
