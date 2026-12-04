import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { AppNavigation, storage } from "../../lib/browser.ts"
import { api, convexQuery } from "../../lib/convex.ts"
import quizCss from "../../styles/quiz.css?url"
import { AccessCodeModal, formatCategoryName, QuizKeys, quizSession } from "./shared.ts"

const LEVEL_DESCRIPTIONS: Record<string, string> = {
  beginner: "You're just getting started on your coding journey. Focus on building strong fundamentals.",
  intermediate: "You have a solid foundation. Keep practicing to advance your skills further.",
  advanced: "Excellent work! You have strong skills. Continue challenging yourself with complex problems."
}

const LEVEL_COLORS: Record<string, string> = {
  beginner: "#ef4444",
  intermediate: "#eab308",
  advanced: "#22c55e"
}

const Results = Schema.Struct({
  overallScore: Schema.Number,
  overallLevel: Schema.String,
  categoryResults: Schema.Array(Schema.Struct({
    category: Schema.String,
    score: Schema.Number,
    level: Schema.String,
    correctCount: Schema.Number,
    totalQuestions: Schema.Number
  })),
  recommendations: Schema.Array(Schema.Struct({
    priority: Schema.String,
    category: Schema.String,
    message: Schema.String
  }))
})
type Results = typeof Results.Type

const M = UiSchema.TaggedEnum({
  Loaded: { results: Results, loggedIn: Schema.Boolean },
  Leave: {},
  ClickedSave: {},
  ClickedRetake: {},
  Retook: {},
  ClosedModal: {},
  LoggedIn: {}
})

// Keeps only the fields the page shows, from either source.
const pick = (raw: Results): Results => ({
  overallScore: raw.overallScore,
  overallLevel: raw.overallLevel,
  categoryResults: raw.categoryResults.map((c) => ({
    category: c.category,
    score: c.score,
    level: c.level,
    correctCount: c.correctCount,
    totalQuestions: c.totalQuestions
  })),
  recommendations: raw.recommendations.map((r) => ({ priority: r.priority, category: r.category, message: r.message }))
})

// Just-finished results come from storage; otherwise Convex. No results
// sends the visitor to the diagnostic start, as before.
// Unreadable saved results are cleared, or the landing page would send the
// visitor straight back here.
const readLocalResults = (): Results | null => {
  const local = storage.get(QuizKeys.results)
  if (!local) return null
  try {
    return JSON.parse(local) as Results
  } catch {
    storage.remove(QuizKeys.results)
    storage.remove(QuizKeys.completed)
    return null
  }
}

const LoadResults = Command.make("LoadResults", {}, () =>
  Effect.gen(function*() {
    const userId = quizSession.userId()
    const loggedIn = !!userId
    const local = readLocalResults()
    if (local) return M.Loaded({ results: pick(local), loggedIn })
    const db = yield* convexQuery<Results | null>(api.diagnostic.getDiagnosticResults, {
      userId: userId || undefined,
      guestId: storage.get(QuizKeys.guestId) || undefined
    })
    return db ? M.Loaded({ results: pick(db), loggedIn }) : M.Leave()
  }).pipe(
    Effect.catchDefect((error) => Effect.logError("Error loading results:", error).pipe(Effect.as(M.Leave()))),
    Effect.catch((error) => Effect.logError("Error loading results:", error).pipe(Effect.as(M.Leave())))
  ))

const Retake = Command.make("Retake", {}, () =>
  Effect.sync(() => {
    storage.remove(QuizKeys.completed)
    storage.remove(QuizKeys.results)
    return M.Retook()
  }))

export const DiagnosticResults = Html.component({
  name: "DiagnosticResults",
  model: Schema.Struct({
    results: Schema.NullOr(Results),
    loggedIn: Schema.Boolean,
    modalOpen: Schema.Boolean
  }),
  message: M
}).make({
  init: ($) => $.set({ results: null, loggedIn: false, modalOpen: false }).run(LoadResults.make()),
  update: {
    Loaded: ($, { results, loggedIn }) => $.evolve({ results, loggedIn }),
    Leave: ($) => $.run(AppNavigation.Diagnostic.push().pipe(Command.asNoop)),
    ClickedSave: ($) => $.evolve({ modalOpen: true }),
    // Clears storage first, so the landing page doesn't bounce back here.
    ClickedRetake: ($) => $.run(Retake.make()),
    Retook: ($) => $.run(AppNavigation.Diagnostic.push().pipe(Command.asNoop)),
    ClosedModal: ($) => $.evolve({ modalOpen: false }),
    LoggedIn: ($) => $.run(AppNavigation.QuizDashboard.push().pipe(Command.asNoop))
  },
  head: () => [
    Head.title("Your Results | Diagnostic Quiz | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "View your diagnostic quiz results and personalized recommendations" }),
    HtmlHead.link({ rel: "stylesheet", href: quizCss })
  ],
  view: (h, model) => {
    const results = model.results
    return h.div.class("page").children(
      Navbar(h, { props: { pinned: true, desktop: [
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Dropdown", label: "Learning", items: [{ label: "100 Hours Back AI Roadmap", href: "/roadmap" }] },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" },
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" }
            ] } }),
      h.main(
        h.section.id("loading-section").class("loading-section").attr("hidden", results ? "" : undefined).children(h.div.class("loading-spinner"), h.p("Loading your results...")),
        h.section.id("results-section").class("diagnostic-results").attr("hidden", results ? undefined : "").children(
          h.div.class("results-container").children(
            h.div.class("overall-score-section").children(
              h.div.class("score-circle").id("score-circle")
                .attr("style", results ? `--score-color: ${LEVEL_COLORS[results.overallLevel] ?? ""};` : undefined).children(
                h.div.class("score-value").id("overall-score").children(results ? `${results.overallScore}%` : "0%"),
                h.div.class("score-label").children("Overall Score")
              ),
              h.div.class("level-badge-container").children(
                (results
                  ? h.div.class(`level-badge level-${results.overallLevel}`).id("level-badge").children(results.overallLevel.toUpperCase())
                  : h.div.class("level-badge").id("level-badge").children("BEGINNER")),
                h.p.class("level-description").id("level-description").children(
                  results ? LEVEL_DESCRIPTIONS[results.overallLevel] ?? "" : "You're just getting started on your coding journey."
                )
              )
            ),
            h.div.class("category-breakdown").children(h.h2("Category Breakdown"), h.div.class("category-results").id("category-results").children(
                ...(results?.categoryResults ?? []).map((cat) =>
                  h.div.class("category-result-item").children(
                    h.div.class("category-info").children(
                      h.span.class("category-name").children(formatCategoryName(cat.category)),
                      " ",
                      h.span.class("category-score").children(`${cat.score}%`)
                    ),
                    h.div.class("category-bar").children(
                      h.div.class(`category-bar-fill level-${cat.level}`).style({ width: `${cat.score}%` })
                    ),
                    h.div.class("category-level").children(
                      h.span.class(`level-tag level-tag-${cat.level}`).children(cat.level),
                      " ",
                      h.span.class("category-detail").children(`${cat.correctCount}/${cat.totalQuestions} correct`)
                    )
                  )
                )
              )),
            h.div.class("recommendations-section").children(
              h.h2("Your Learning Path"),
              h.div.class("recommendations-list").id("recommendations-list").children(
                ...(results?.recommendations ?? []).map((rec) =>
                  h.div.class(`recommendation-item priority-${rec.priority}`).children(
                    h.div.class("recommendation-priority").children(`${rec.priority.toUpperCase()} PRIORITY`),
                    h.div.class("recommendation-category").children(formatCategoryName(rec.category)),
                    h.p.class("recommendation-message").children(rec.message)
                  )
                )
              )
            ),
            h.div.class("results-cta").id("results-cta").attr("hidden", model.loggedIn ? "" : undefined).children(
              h.div.class("cta-card cta-card-primary").children(
                h.h3("Save Your Results"),
                h.p("Enter an access code to save your results to your account and unlock the full platform."),
                h.button.class("primary-button").id("save-results-btn").on("click", M.ClickedSave()).children("Enter Access Code")
              ),
              h.div.class("cta-card").children(
                h.h3("Retake Assessment"),
                h.p("Want to try again? You can retake the diagnostic quiz anytime."),
                h.button.class("secondary-button").id("retake-btn").on("click", M.ClickedRetake()).children("Retake Quiz")
              )
            ),
            h.div.class("results-cta").id("dashboard-cta").attr("hidden", model.loggedIn ? undefined : "").children(
              h.div.class("cta-card cta-card-primary").children(
                h.h3("Results Saved!"),
                h.p("Your diagnostic results have been saved to your account."),
                h.a.class("primary-button").attr("href", "/quizzes/dashboard").children("Go to Dashboard")
              )
            )
          )
        )
      ),
      AccessCodeModal(h, {
        props: {
          open: model.modalOpen,
          intro: "Enter the code you received when you joined the Academy to save your results.",
          submitLabel: "Save Results",
          loadingLabel: "Saving...",
          strictMigration: true
        },
        onEmit: (event) => event._tag === "LoggedIn" ? M.LoggedIn() : M.ClosedModal()
      }),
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
