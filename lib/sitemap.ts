// Builds sitemap.xml for the prerendered pages. Paths have no trailing slash,
// except the homepage, which is the bare origin plus "/". `lastmod` maps a
// path to the ISO date its content last changed; pages without one omit it.
export const sitemapXml = (
  origin: string,
  paths: ReadonlyArray<string>,
  lastmod: ReadonlyMap<string, string> = new Map()
): string => {
  const urls = paths.map((path) => {
    const date = lastmod.get(path)
    const modified = date ? `<lastmod>${escapeXml(date)}</lastmod>` : ""
    return `  <url><loc>${escapeXml(origin + path)}</loc>${modified}</url>`
  })
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
    ""
  ].join("\n")
}

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")
