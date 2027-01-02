# altcoder

[![CI](https://github.com/faeldon/faeldon-website/actions/workflows/ci.yml/badge.svg)](https://github.com/faeldon/faeldon-website/actions/workflows/ci.yml)
[![Netlify Status](https://api.netlify.com/api/v1/badges/9289d080-75b7-43d4-bf90-16af8b0467da/deploy-status)](https://app.netlify.com/sites/faeldon/deploys)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

The source of **[james.faeldon.com](https://james.faeldon.com)**, James Faeldon's blog: notes from
the open source projects I build, and opinions on AI, software and technology.

[![The altcoder home page, with the name, a short introduction and the latest post](.github/screenshot.png)](https://james.faeldon.com)

## What's inside

- **[Astro](https://astro.build/) and MDX**, built to static HTML. Two small scripts run in the
  browser: one marks your place in a post's outline, and the other counts visits with
  [GoatCounter](https://www.goatcounter.com), without cookies.
- **Plain scoped CSS**, with [Bitter](https://fonts.google.com/specimen/Bitter) for headings and
  [Open Sans](https://fonts.google.com/specimen/Open+Sans) for text, both served from the site.
- **Posts listed by year, project and category**, with an *On this page* outline for the longer ones
  and headings you can link to.
- **Code highlighting** with [Shiki](https://shiki.style/).
- **Made to be found and shared**: a sitemap, JSON-LD, and Open Graph and Twitter tags.

[Netlify](https://www.netlify.com) builds and deploys every push to `main`.

## Run it locally

You need Node 24 (`.nvmrc`).

```bash
git clone https://github.com/faeldon/faeldon-website.git
cd faeldon-website
npm ci
npm run dev
```

Then open <http://localhost:4321>.

| Command              | What it does                                                       |
| -------------------- | ------------------------------------------------------------------ |
| `npm run dev`        | Serves the site and reloads it as you edit                         |
| `npm run build`      | Checks types and post frontmatter, then builds into `dist/`        |
| `npm run preview`    | Serves the build                                                   |
| `npm run lint`       | Runs ESLint and checks formatting (`npm run format` fixes it)      |
| `npm run check:urls` | Checks that every published address still has a page or a redirect |
| `npm run check:dist` | Checks the built pages: links, headings, head tags and scripts     |

CI runs lint, build and both checks on every pull request. The two checks read `dist/`, so build
first.

## Write a post

1. Create `blog/YYYY-MM-DD/index.mdx`:

   ```mdx
   ---
   date: "2027-01-31"
   title: "The Title of the Post"
   categories:
     - Coding
   subtitle: "Optional. The line under the title."
   summary: "Optional. The paragraph on the home page."
   project: sdlc # Optional. A name from src/projects.ts.
   ---

   The post starts here.
   ```

2. Put its images in `public/img/` and link to them as `/img/name.png`.
3. Add its address to `scripts/expected-urls.txt`, here `/the-title-of-the-post`. It comes from the
   title, so changing a published title needs a redirect in `netlify.toml`.

## Find your way around

| Path                     | What's there                                                         |
| ------------------------ | -------------------------------------------------------------------- |
| `blog/`                  | The posts, one folder per date                                       |
| `src/config.ts`          | The site's name, description, social details and GoatCounter code    |
| `src/projects.ts`        | The projects on the home page                                        |
| `src/pages/`             | The home, post and category pages                                    |
| `src/styles/`            | The theme's colors and fonts                                         |
| `scripts/`               | The two checks on the built site                                     |
| `netlify.toml`           | Build settings and redirects                                         |
| [`AGENTS.md`](AGENTS.md) | The architecture and the rules, for coding agents and curious people |

## Contributing

Found a typo, a broken link or a bug? [Open an issue](https://github.com/faeldon/faeldon-website/issues)
or send a pull request. Please read the [contributing guide](CONTRIBUTING.md) and the
[code of conduct](CODE_OF_CONDUCT.md) first.

You're welcome to build your own blog from this code. Swap in your own posts, `src/config.ts`,
`src/projects.ts`, images and redirects, and adjust the scripts in `scripts/`, which check for this
blog's posts and its GoatCounter code.

## Credits

The design started from [LekoArts' Minimal Blog](https://github.com/LekoArts/gatsby-starter-minimal-blog).
The code is under the [MIT License](LICENSE), except `public/count.js`, which is GoatCounter's, under
the ISC license.
