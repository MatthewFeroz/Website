import { describe, expect, test } from "bun:test"
import { sitemapXml } from "../lib/sitemap"
import { SITE_URL } from "../src/lib/site"
import { articlePath, articles } from "../src/articles"
import { prerenderPaths, sitemapLastmod, sitemapPaths } from "../src/routes"

describe("sitemap", () => {
  test("lists each path once on the production origin", () => {
    const xml = sitemapXml(SITE_URL, ["/", "/t3-code"])
    expect(xml).toContain("<loc>https://matthewferoz.com/</loc>")
    expect(xml).toContain("<loc>https://matthewferoz.com/t3-code</loc>")
    expect(xml.match(/<url>/g)?.length).toBe(2)
    expect(xml.startsWith(`<?xml version="1.0" encoding="UTF-8"?>`)).toBe(true)
  })

  test("escapes XML characters in URLs", () => {
    expect(sitemapXml(SITE_URL, ["/a?b=1&c=2"])).toContain("/a?b=1&amp;c=2")
  })

  test("includes public pages and the T3 Code page, and leaves out private ones", () => {
    expect(sitemapPaths).toContain("/")
    expect(sitemapPaths).toContain("/t3-code")
    expect(sitemapPaths).toContain("/about")
    for (const path of ["/account", "/courses/admin", "/quizzes/dashboard", "/quizzes/resources", "/404-not-found"]) {
      expect(sitemapPaths).not.toContain(path)
    }
    for (const path of sitemapPaths) expect(prerenderPaths).toContain(path)
  })

  test("adds <lastmod> only for paths with a known date", () => {
    const xml = sitemapXml(SITE_URL, ["/", "/t3-code"], new Map([["/t3-code", "2026-12-07"]]))
    expect(xml).toContain("<loc>https://matthewferoz.com/t3-code</loc><lastmod>2026-12-07</lastmod>")
    expect(xml).toContain("<loc>https://matthewferoz.com/</loc></url>")
  })

  test("dates every article and the articles index", () => {
    for (const a of articles) expect(sitemapLastmod.get(articlePath(a))).toBe(a.published)
    expect(sitemapLastmod.get("/articles")).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    for (const path of sitemapLastmod.keys()) expect(sitemapPaths).toContain(path)
  })
})
