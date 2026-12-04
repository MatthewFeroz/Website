import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { AppNavigation } from "../../lib/browser.ts"
import { api, convexQuery } from "../../lib/convex.ts"
import { AppRoute } from "../../routes.ts"
import quizCss from "../../styles/quiz.css?url"
import { formatCategoryName, quizSession } from "./shared.ts"

const QuizProgress = Schema.Struct({
  quizId: Schema.String,
  title: Schema.String,
  category: Schema.String,
  difficulty: Schema.String,
  attemptCount: Schema.Number,
  bestScore: Schema.NullOr(Schema.Number),
  passed: Schema.Boolean
})
const CategoryProgress = Schema.Struct({
  category: Schema.String,
  total: Schema.Number,
  passed: Schema.Number,
  percentage: Schema.Number
})
const Progress = Schema.Struct({
  quizzes: Schema.Array(QuizProgress),
  categories: Schema.Array(CategoryProgress),
  totalQuizzes: Schema.Number,
  completedQuizzes: Schema.Number
})
type Progress = typeof Progress.Type
const Diagnostic = Schema.Struct({ overallLevel: Schema.String, overallScore: Schema.Number })

const M = UiSchema.TaggedEnum({
  Loaded: {
    email: Schema.String,
    progress: Progress,
    unlocked: Schema.Number,
    diagnostic: Schema.NullOr(Diagnostic)
  },
  LoggedOut: {},
  Failed: { message: Schema.String },
  ClickedLogout: {}
})

const emptyProgress: Progress = { quizzes: [], categories: [], totalQuizzes: 0, completedQuizzes: 0 }

// Checks the stored quiz session, then loads progress, unlocked resources
// and diagnostic results. The last three fall back on failure, as before.
const LoadDashboard = Command.make("LoadDashboard", {}, () =>
  Effect.gen(function*() {
    const userId = quizSession.userId()
    const email = quizSession.email()
    if (!userId) return M.LoggedOut()
    const session = yield* convexQuery<{ valid: boolean }>(api.auth.validateSession, { userId })
    if (!session.valid) {
      quizSession.clear()
      return M.LoggedOut()
    }
    const progress = yield* convexQuery<Progress>(api.quizzes.getUserProgress, { userId }).pipe(
      Effect.map((p) => ({
        quizzes: p.quizzes.map((q) => ({
          quizId: q.quizId,
          title: q.title,
          category: q.category,
          difficulty: q.difficulty,
          attemptCount: q.attemptCount,
          bestScore: q.bestScore ?? null,
          passed: q.passed
        })),
        categories: p.categories.map((c) => ({ category: c.category, total: c.total, passed: c.passed, percentage: c.percentage })),
        totalQuizzes: p.totalQuizzes,
        completedQuizzes: p.completedQuizzes
      })),
      Effect.catch((error) => Effect.logError("[Dashboard] Failed to load progress:", error).pipe(Effect.as(emptyProgress)))
    )
    const resources = yield* convexQuery<Array<{ isUnlocked: boolean }>>(api.resources.getAvailableResources, { userId }).pipe(
      Effect.catch((error) =>
        Effect.logError("[Dashboard] Failed to load resources:", error).pipe(Effect.as([] as Array<{ isUnlocked: boolean }>))
      )
    )
    const diagnostic = yield* convexQuery<{ overallLevel: string; overallScore: number } | null>(
      api.diagnostic.getDiagnosticResults,
      { userId }
    ).pipe(
      Effect.map((d) => d ? { overallLevel: d.overallLevel, overallScore: d.overallScore } : null),
      Effect.catch((error) => Effect.logError("[Dashboard] Failed to load diagnostic results:", error).pipe(Effect.as(null)))
    )
    return M.Loaded({
      email: email || "User",
      progress,
      unlocked: resources.filter((r) => r.isUnlocked).length,
      diagnostic
    })
  }).pipe(
    Effect.catch((error) =>
      Effect.logError("Error loading dashboard:", error).pipe(
        Effect.as(M.Failed({ message: error.message || "Unknown error" }))
      )
    )
  ))

const Logout = Command.make("Logout", {}, () => Effect.sync(() => quizSession.clear()).pipe(Effect.as(M.LoggedOut())))

const LEVEL_COLORS: Record<string, string> = { beginner: "#ef4444", intermediate: "#eab308", advanced: "#22c55e" }
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const QuizDashboard = Html.component({
  name: "QuizDashboard",
  model: Schema.Struct({
    phase: Schema.Literals(["loading", "ready", "failed"]),
    failure: Schema.String,
    email: Schema.String,
    progress: Progress,
    unlocked: Schema.Number,
    diagnostic: Schema.NullOr(Diagnostic)
  }),
  message: M
}).make({
  init: ($) =>
    $.set({ phase: "loading", failure: "", email: "", progress: emptyProgress, unlocked: 0, diagnostic: null })
      .run(LoadDashboard.make()),
  update: {
    Loaded: ($, { email, progress, unlocked, diagnostic }) => $.evolve({ phase: "ready", email, progress, unlocked, diagnostic }),
    LoggedOut: ($) => $.run(AppNavigation.Quizzes.push().pipe(Command.asNoop)),
    Failed: ($, { message }) => $.evolve({ phase: "failed", failure: message }),
    ClickedLogout: ($) => $.run(Logout.make())
  },
  head: () => [
    Head.title("Dashboard | Quiz Platform | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Your quiz dashboard - track progress and take quizzes" }),
    HtmlHead.link({ rel: "stylesheet", href: quizCss })
  ],
  view: (h, model) => {
    const progress: Progress = model.progress
    const scored = progress.quizzes.filter((q) => q.bestScore !== null)
    const average = scored.length
      ? Math.round(scored.reduce((sum, q) => sum + (q.bestScore ?? 0), 0) / scored.length) + "%"
      : "-"
    const diagnostic = model.diagnostic
    const muted = (text: string) => h.p.attr("style", "color: #9aa0aa;").children(text)
    return h.div.class("page").children(
      Navbar(h, { props: { pinned: true, desktop: [
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Link", label: "Dashboard", href: "/quizzes/dashboard", active: true },
              { _tag: "Link", label: "Resources", href: "/quizzes/resources" },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" },
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" }
            ] } }),
      h.main(
        h.section.id("loading-section").class("loading-section").attr("hidden", model.phase === "ready" ? "" : undefined).children(
          ...(model.phase === "failed"
            ? [
              h.div.attr("style", "text-align: center; padding: 2rem;").children(
                h.p.attr("style", "color: #ef4444; font-size: 1.2rem; margin-bottom: 1rem;").children("Error Loading Dashboard"),
                " ",
                h.p.attr("style", "color: #9aa0aa; margin-bottom: 0.5rem;").children(model.failure),
                " ",
                h.p.attr("style", "color: #666; font-size: 0.85rem; margin-bottom: 1.5rem;").children("Check browser console for details"),
                " ",
                h.a.attrs({ href: "/quizzes", class: "primary-button" }).children("Back to Quizzes")
              )
            ]
            : [h.div.class("loading-spinner"), h.p("Loading your dashboard...")])
        ),
        h.section.id("dashboard-section").class("dashboard").attr("hidden", model.phase === "ready" ? undefined : "").children(
          h.div.class("dashboard-inner").children(
            h.div.class("dashboard-header").children(
              h.h1("Your Dashboard"),
              h.div.class("user-info").children(
                h.span.class("user-email").id("user-email").children(model.email),
                " ",
                h.button.class("logout-button").id("logout-button").on("click", M.ClickedLogout()).children("Log Out")
              )
            ),
            h.div.class("stats-grid").id("stats-grid").children(
              h.div.class("stat-card").children(
                h.div.class("stat-value").id("stat-completed").children(String(progress.completedQuizzes)),
                h.div.class("stat-label").children("Quizzes Completed")
              ),
              h.div.class("stat-card").children(
                h.div.class("stat-value").id("stat-total").children(String(progress.totalQuizzes)),
                h.div.class("stat-label").children("Total Quizzes")
              ),
              h.div.class("stat-card").children(
                h.div.class("stat-value highlight").id("stat-average").children(average),
                h.div.class("stat-label").children("Average Score")
              ),
              h.div.class("stat-card").children(
                h.div.class("stat-value").id("stat-resources").children(String(model.unlocked)),
                h.div.class("stat-label").children("Resources Unlocked")
              )
            ),
            h.div.class("diagnostic-banner").id("diagnostic-banner").attr("hidden", model.phase === "ready" ? undefined : "").children(
              model.phase !== "ready"
                ? null
                : diagnostic === null
                ? h.div.class("diagnostic-banner-content diagnostic-banner-prompt").children(
                  h.div.class("diagnostic-banner-text").children(
                    h.h3("Discover Your Skill Level"),
                    " ",
                    h.p("Take our free diagnostic quiz to assess your strengths and get personalized recommendations.")
                  ),
                  " ",
                  h.a.attrs({ href: "/quizzes/diagnostic", class: "primary-button" }).children("Take Diagnostic")
                )
                : h.div.class("diagnostic-banner-content diagnostic-banner-results").children(
                  h.div.class("diagnostic-banner-level").children(
                    h.span.class("level-indicator").attr("style", `background: ${LEVEL_COLORS[diagnostic.overallLevel]}`),
                    " ",
                    h.div(
                      h.span.class("level-label").children("Your Skill Level"),
                      " ",
                      h.span.class("level-value").children(capitalize(diagnostic.overallLevel))
                    )
                  ),
                  " ",
                  h.div.class("diagnostic-banner-score").children(
                    h.span.class("score-value").children(diagnostic.overallScore + "%"),
                    " ",
                    h.span.class("score-label").children("Overall Score")
                  ),
                  " ",
                  h.a.attrs({ href: "/quizzes/diagnostic-results", class: "secondary-button" }).children("View Details")
                )
            ),
            h.div.class("category-progress").id("category-progress").children(
              h.h2("Progress by Category"),
              h.div.class("progress-bars").id("progress-bars").children(
                ...(model.phase !== "ready"
                  ? []
                  : progress.categories.length === 0
                  ? [muted("No categories yet")]
                  : progress.categories.map((cat) =>
                    h.div.key(cat.category).class("progress-item").children(
                      h.div.class("progress-label").children(
                        h.span.class("progress-name").children(formatCategoryName(cat.category)),
                        " ",
                        h.span.class("progress-count").children(`${cat.passed}/${cat.total} passed`)
                      ),
                      " ",
                      h.div.class("progress-bar").children(h.div.class("progress-fill").attr("style", `width: ${cat.percentage}%`))
                    )
                  ))
              )
            ),
            h.div.class("quiz-list-section").children(
              h.h2("Available Quizzes"),
              h.div.class("quiz-grid").id("quiz-grid").children(
                ...(model.phase !== "ready"
                  ? []
                  : progress.quizzes.length === 0
                  ? [muted("No quizzes available yet")]
                  : progress.quizzes.map((quiz) => {
                    const href = AppRoute.Quiz.href({ search: { id: quiz.quizId } })
                    const [status, statusClass, label, buttonClass] = quiz.passed
                      ? [`✓ Passed (${quiz.bestScore}%)`, "status-passed", "Retake", "quiz-button-secondary"]
                      : quiz.attemptCount > 0
                      ? [`Best: ${quiz.bestScore}%`, "status-failed", "Try Again", "quiz-button-primary"]
                      : ["Not started", "status-new", "Start Quiz", "quiz-button-primary"]
                    return h.div.key(quiz.quizId).class("quiz-card").children(
                      h.div.class("quiz-card-header").children(
                        h.h3(quiz.title),
                        " ",
                        h.span.class(`difficulty-badge difficulty-${quiz.difficulty}`).children(quiz.difficulty)
                      ),
                      " ",
                      h.div.class("quiz-card-meta").children(h.span(formatCategoryName(quiz.category))),
                      " ",
                      h.div.class("quiz-card-footer").children(
                        h.span.class(`quiz-status ${statusClass}`).children(status),
                        " ",
                        h.a.attrs({ href, class: `quiz-button ${buttonClass}` }).children(label)
                      )
                    )
                  }))
              )
            )
          )
        )
      ),
      SiteFooter(h, [
              { label: "Sponsorship", href: "/sponsorship" },
              { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { label: "Instagram", href: "https://www.instagram.com/mattferoz", target: "_blank" },
              { label: "Newsletter", href: "/newsletter" },
              { label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" }
            ])
    )
  }
})
