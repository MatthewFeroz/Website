import { plugin as effectUiServer } from "effect/ui/html/HtmlServerVite"
import type { Plugin } from "vite"
import { getYouTubeFeed, youtubeErrorResponse, youtubeResponse } from "./lib/youtube.ts"
import { fetchSubstackPosts } from "./lib/substack.ts"
import { sitemapXml } from "./lib/sitemap.ts"
import { articlePath, articles } from "./src/articles/index.ts"
import { SITE_URL } from "./src/lib/site.ts"
import { sitemapPaths } from "./src/routes.ts"

// Writes dist/sitemap.xml from the prerendered routes, once, in the client build.
const sitemap = (): Plugin => ({
  name: "sitemap",
  apply: "build",
  generateBundle() {
    if (this.environment.name !== "client") return
    const modified = {
      "/": "2026-12-18",
      "/contact": "2026-12-18",
      "/sponsorship": "2026-12-18",
      "/t3-code": "2026-12-18",
      ...Object.fromEntries(articles.map((a) => [articlePath(a), a.modified ?? a.published]))
    }
    this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemapXml(SITE_URL, sitemapPaths, modified) })
  }
})

// In production Cloudflare Pages serves /youtube/videos from functions/, and
// the newsletter page falls back to Convex for /blog/feed. In `vite dev` this
// plugin answers both so local pages behave like the live site.
const devFeeds = (): Plugin => {
  let youtubeCache: Awaited<ReturnType<typeof getYouTubeFeed>> | null = null
  return {
    name: "dev-feeds",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          if (req.url === "/youtube/videos") {
            let response: Response
            try {
              youtubeCache = await getYouTubeFeed({ cached: youtubeCache })
              response = youtubeResponse(youtubeCache)
            } catch {
              response = youtubeErrorResponse()
            }
            res.statusCode = response.status
            response.headers.forEach((value, key) => res.setHeader(key, value))
            res.end(await response.text())
            return
          }
          if (req.url === "/blog/feed") {
            const posts = await fetchSubstackPosts()
            res.setHeader("Content-Type", "application/json")
            res.setHeader("Access-Control-Allow-Origin", "*")
            res.end(JSON.stringify(posts))
            return
          }
        } catch (error) {
          res.statusCode = 500
          res.setHeader("Content-Type", "application/json")
          res.end(JSON.stringify({ error: String(error) }))
          return
        }
        next()
      })
    }
  }
}

export default {
  plugins: [devFeeds(), sitemap(), effectUiServer({ entry: "/src/entry.server.ts" })],
  build: { outDir: "dist" }
}
