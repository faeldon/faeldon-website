// The open source projects the home page lists, in this order. A post names its project by `name` in
// its frontmatter, which gives the post its GitHub link and the project its Notes link.
export const projects = [
  {
    name: 'sdlc',
    description:
      'A Claude Code plugin that runs the software development workflow you already know, the AI-native way.',
  },
  {
    name: 'philippines-json-maps',
    description:
      'Philippine administrative boundaries in GeoJSON and TopoJSON, from the regions down to the barangays.',
  },
  {
    name: 'descendant-table',
    description: 'Spark GraphX code that turns an org chart into a lookup table for row-level access control.',
  },
  {
    name: 'data-science-stack',
    description: 'A Docker image with Anaconda3, Jupyter and Databricks Connect for data science teams.',
  },
] as const

export const projectNames = projects.map((project) => project.name)

export const projectUrl = (name: string) => `https://github.com/faeldon/${name}`
