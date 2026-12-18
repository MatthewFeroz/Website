// Builds sitemap.xml for the prerendered pages. Paths have no trailing slash,
// except the homepage, which is the bare origin plus "/".
export const sitemapXml = (origin: string, paths: ReadonlyArray<string>, modified: Readonly<Record<string, string>> = {}): string => {
  const urls = paths.map((path) => {
    const date = modified[path]
    const lastmod = date ? `<lastmod>${escapeXml(date)}</lastmod>` : ""
    return `  <url><loc>${escapeXml(origin + path)}</loc>${lastmod}</url>`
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
