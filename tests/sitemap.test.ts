import { describe, expect, test } from "bun:test"
import { sitemapXml } from "../lib/sitemap"
import { SITE_URL } from "../src/lib/site"
import { prerenderPaths, sitemapPaths } from "../src/routes"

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
    for (const path of ["/account", "/courses/admin", "/quizzes/dashboard", "/quizzes/resources", "/404-not-found"]) {
      expect(sitemapPaths).not.toContain(path)
    }
    for (const path of sitemapPaths) expect(prerenderPaths).toContain(path)
  })
})
