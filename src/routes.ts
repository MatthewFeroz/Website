import { Schema } from "effect"
import { Route } from "effect/ui"
import { articlePath, articles } from "./articles/index.ts"
import { checkedOn as t3CodeCheckedOn } from "./pages/t3code/content.ts"

// Every page of matthewferoz.com. Effect UI prints paths without a trailing
// slash, so `/coaching/` is now `/coaching` (Cloudflare Pages redirects the
// old form). Old `.html` quiz and course URLs redirect the same way.
export const AppRoute = Route.union({
  Home: Route.make("/"),
  About: Route.make("/about"),
  Coaching: Route.make("/coaching"),
  Contact: Route.make("/contact"),
  Guide: Route.make("/guide"),
  AiCoaching: Route.make("/ai-coaching"),
  AiCoachingCeos: Route.make("/ai-coaching-for-ceos"),
  AiCoachingLawyers: Route.make("/ai-coaching-for-lawyers"),
  AiCoachingSurgeons: Route.make("/ai-coaching-for-surgeons"),
  Articles: Route.make("/articles"),
  Article: Route.make("/articles/:slug", { params: { slug: Schema.String } }),
  Account: Route.make("/account"),
  Courses: Route.make("/courses"),
  Course: Route.make("/courses/course", { search: { slug: Schema.optional(Schema.String) } }),
  CoursesAdmin: Route.make("/courses/admin"),
  Events: Route.make("/events"),
  Newsletter: Route.make("/newsletter", {
    search: { confirmed: Schema.optional(Schema.String), reason: Schema.optional(Schema.String) }
  }),
  NewsletterConfirm: Route.make("/newsletter/confirm", { search: { token: Schema.optional(Schema.String) } }),
  Platform: Route.make("/platform"),
  PlatformSuccess: Route.make("/platform/success", { search: { session_id: Schema.optional(Schema.String) } }),
  Privacy: Route.make("/privacy"),
  Terms: Route.make("/terms"),
  Resume: Route.make("/resume"),
  Roadmap: Route.make("/roadmap"),
  Sponsorship: Route.make("/sponsorship"),
  T3Code: Route.make("/t3-code"),
  Quizzes: Route.make("/quizzes"),
  Quiz: Route.make("/quizzes/quiz", { search: { id: Schema.optional(Schema.String) } }),
  QuizDashboard: Route.make("/quizzes/dashboard"),
  QuizResources: Route.make("/quizzes/resources"),
  Diagnostic: Route.make("/quizzes/diagnostic"),
  DiagnosticQuiz: Route.make("/quizzes/diagnostic-quiz"),
  DiagnosticResults: Route.make("/quizzes/diagnostic-results"),
  NotFound: Route.make("/*")
})
export type AppRoute = typeof AppRoute.Type

// Paths written to static HTML at build time (everything but the catch-all).
export const prerenderPaths: ReadonlyArray<string> = [
  "/", "/about", "/coaching", "/contact", "/guide", "/ai-coaching", "/ai-coaching-for-ceos",
  "/ai-coaching-for-lawyers", "/ai-coaching-for-surgeons", "/account", "/courses",
  "/courses/course", "/courses/admin", "/events", "/newsletter", "/newsletter/confirm",
  "/platform", "/platform/success", "/privacy", "/terms", "/resume", "/roadmap",
  "/sponsorship", "/t3-code", "/quizzes", "/quizzes/quiz", "/quizzes/dashboard", "/quizzes/resources",
  "/quizzes/diagnostic", "/quizzes/diagnostic-quiz", "/quizzes/diagnostic-results",
  "/404-not-found",
  "/articles", ...articles.map(articlePath)
]

// Prerendered paths left out of sitemap.xml: signed-in pages, pages that need
// a query string, and confirmation or result screens.
const notInSitemap: ReadonlySet<string> = new Set([
  "/account", "/courses/course", "/courses/admin", "/newsletter/confirm", "/platform/success",
  "/quizzes/quiz", "/quizzes/dashboard", "/quizzes/resources", "/quizzes/diagnostic-quiz", "/quizzes/diagnostic-results",
  "/404-not-found"
])

export const sitemapPaths: ReadonlyArray<string> = prerenderPaths.filter((path) => !notInSitemap.has(path))

// <lastmod> dates for pages whose content has a known date. The articles index
// changes whenever a new article goes up.
const newestArticle = articles.map((a) => a.published).sort().at(-1)
export const sitemapLastmod: ReadonlyMap<string, string> = new Map<string, string>([
  ["/t3-code", t3CodeCheckedOn.iso],
  ...(newestArticle ? [["/articles", newestArticle] as const] : []),
  ...articles.map((a) => [articlePath(a), a.published] as const)
])
