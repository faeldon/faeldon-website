
**Resolved**

- **Site code:** `altcoder`. You settled this on 2027-01-02.
- **Footer line:** yes. The notes settle that there is one, but not its wording. I propose "Visits are counted without cookies, using GoatCounter.", as plain text with no link.
- **Where `count.js` loads from:** a copy served from the blog. You settled this too.
- **How to keep previews out of the count:** the page checks its own host when it loads. The notes offered this or leaving the script out of non-production builds. The second would leave CI nothing to check, and would still count visits to `faeldon.netlify.app`.
- **Does every page share one layout?** Yes, all four templates in `src/pages/` use `BaseLayout.astro`.

**Where the notes and the intent differ**

- The intent lists the site code, footer line and source of `count.js` as open questions. The notes record your answers, so I used those.
- The intent says the counter can be removed by deleting the script tag and its check. With a self-served copy and a footer line, removal also means deleting `public/count.js`, the config value, two ignore entries and some text. The design lists them all.
- Serving a copy adds three files the intent's *Affected* doesn't list: `public/count.js`, `.prettierignore` and `eslint.config.js`.

**Decisions in the notes**

- All are taken in or listed under Alternatives rejected.
- "Build this change in the factory" is about how the work is run, so it isn't in the spec.

**Not verified**

- I didn't open `count.js` or GoatCounter's help pages. What the spec says about them comes from the notes. R4 and R5 test the copy itself.

**Nits**

- None were named or offered, so none are taken in.

**Left for you**

- **Is the footer wording right?** Approving the spec approves that sentence. Linking "GoatCounter" to its site would tell curious readers more, but adds an outside link to keep working.
- **When will you create the GoatCounter site?** It should exist before this lands. Otherwise early visits are lost, and someone else could take the code.
