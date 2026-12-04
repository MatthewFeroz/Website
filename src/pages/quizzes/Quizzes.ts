import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar, type NavCta } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { AppNavigation } from "../../lib/browser.ts"
import { api, convexQuery } from "../../lib/convex.ts"
import quizCss from "../../styles/quiz.css?url"
import { AccessCodeModal, formatCategoryName, quizSession } from "./shared.ts"

const QuizSummary = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  difficulty: Schema.String,
  category: Schema.String,
  questionCount: Schema.Number,
  description: Schema.String,
  passingScore: Schema.Number
})

const M = UiSchema.TaggedEnum({
  ReadLogin: { loggedIn: Schema.Boolean },
  LoadedQuizzes: { quizzes: Schema.Array(QuizSummary) },
  FailedQuizzes: {},
  ClickedLogin: {},
  ClickedReturningLogin: {},
  ClickedStartQuiz: { quizId: Schema.String },
  LoggedIn: {},
  ClosedModal: {}
})

// The CTA opens the access-code modal until someone is logged in.
const loginCta: NavCta = {
  href: "#",
  full: "MEMBER LOGIN",
  short: "LOGIN",
  mobile: "MEMBER LOGIN",
  id: "login-cta",
  mobileId: "mobile-login-cta",
  emits: true
}
const dashboardCta: NavCta = {
  href: "/quizzes/dashboard",
  full: "MY DASHBOARD",
  short: "DASHBOARD",
  mobile: "MY DASHBOARD",
  id: "login-cta",
  mobileId: "mobile-login-cta"
}

// localStorage is read here, after hydration, so the prerender stays logged out.
const ReadLogin = Command.make("ReadLogin", {}, () =>
  Effect.sync(() => M.ReadLogin({ loggedIn: !!quizSession.userId() })))

// Public list; no login needed.
const LoadQuizzes = Command.make("LoadQuizzes", {}, () =>
  convexQuery<
    Array<{
      _id: string
      title: string
      difficulty: string
      category: string
      questionCount: number
      description: string
      passingScore: number
    }>
  >(api.quizzes.getActiveQuizzes, {}).pipe(
    Effect.map((quizzes) =>
      M.LoadedQuizzes({
        quizzes: quizzes.map((q) => ({
          id: q._id,
          title: q.title,
          difficulty: q.difficulty,
          category: q.category,
          questionCount: q.questionCount,
          description: q.description,
          passingScore: q.passingScore
        }))
      })
    ),
    Effect.catch((error) => Effect.logError("Error loading quizzes:", error).pipe(Effect.as(M.FailedQuizzes())))
  ))

export const Quizzes = Html.component({
  name: "Quizzes",
  model: Schema.Struct({
    loggedIn: Schema.Boolean,
    phase: Schema.Literals(["loading", "loaded", "failed"]),
    quizzes: Schema.Array(QuizSummary),
    modalOpen: Schema.Boolean,
    selectedQuizId: Schema.NullOr(Schema.String)
  }),
  message: M
}).make({
  init: ($) =>
    $.set({ loggedIn: false, phase: "loading", quizzes: [], modalOpen: false, selectedQuizId: null })
      .run(ReadLogin.make())
      .run(LoadQuizzes.make()),
  update: {
    ReadLogin: ($, { loggedIn }) => $.evolve({ loggedIn }),
    LoadedQuizzes: ($, { quizzes }) => $.evolve({ phase: "loaded", quizzes }),
    FailedQuizzes: ($) => $.evolve({ phase: "failed" }),
    ClickedLogin: ($) => $.evolve({ modalOpen: true }),
    ClickedReturningLogin: ($) =>
      $.model.loggedIn
        ? $.run(AppNavigation.QuizDashboard.push().pipe(Command.asNoop))
        : $.evolve({ modalOpen: true }),
    ClickedStartQuiz: ($, { quizId }) =>
      $.model.loggedIn
        ? $.run(AppNavigation.Quiz.push({ search: { id: quizId } }).pipe(Command.asNoop))
        : $.evolve({ modalOpen: true, selectedQuizId: quizId }),
    LoggedIn: ($) => {
      const quizId = $.model.selectedQuizId
      return $.evolve({ loggedIn: true }).run(
        quizId
          ? AppNavigation.Quiz.push({ search: { id: quizId } }).pipe(Command.asNoop)
          : AppNavigation.QuizDashboard.push().pipe(Command.asNoop)
      )
    },
    ClosedModal: ($) => $.evolve({ modalOpen: false, selectedQuizId: null })
  },
  head: () => [
    Head.title("Learning | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Discover your skill level with our free diagnostic assessment and master technical interviews with interactive quizzes" }),
    HtmlHead.link({ rel: "stylesheet", href: quizCss })
  ],
  view: (h, model) => {
    const hidden = (show: boolean) => show ? undefined : ""
    return h.div.class("page").children(
      Navbar(h, { props: { pinned: true, desktop: [
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Dropdown", label: "Learning", items: [{ label: "100 Hours Back AI Roadmap", href: "/roadmap" }] },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" }
            ], mobile: [
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Dropdown", label: "Learning", items: [{ label: "100 Hours Back AI Roadmap", href: "/roadmap" }] },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" }
            ], cta: model.loggedIn ? dashboardCta : loginCta },
        onEmit: { ClickedCta: () => M.ClickedLogin() }
      }),
      h.main(
        h.section.class("learning-hero").children(
          h.div.class("learning-hero-inner").children(
            h.div.class("learning-hero-content").children(
              h.h1("Discover Your Skill Level"),
              h.p(
                "Take our free diagnostic assessment to find out where you stand with ",
                h.strong("Python"),
                " and ",
                h.strong("LeetCode patterns"),
                ". Get personalized recommendations based on your results."
              )
            ),
            h.div.class("quiz-preview-mockup").children(
              h.div.class("mockup-header").children(h.span.class("mockup-badge").children("PREVIEW")),
              h.div.class("mockup-question-card").children(
                h.div.class("mockup-progress").children("Question 3 of 20"),
                h.div.class("mockup-question-text").children("What is the time complexity of binary search?"),
                h.div.class("mockup-options").children(
                  h.div.class("mockup-option").children(h.span.class("mockup-radio"), " ", h.span("O(n)")),
                  h.div.class("mockup-option mockup-option-selected").children(h.span.class("mockup-radio mockup-radio-selected"), " ", h.span("O(log n)")),
                  h.div.class("mockup-option").children(h.span.class("mockup-radio"), " ", h.span("O(n²)"))
                )
              )
            ),
            h.a.class("primary-button diagnostic-cta-btn").attr("href", "/quizzes/diagnostic").children("START FREE ASSESSMENT"),
            h.div.class("feature-pills").children(
              h.span.class("feature-pill").children("~25 minutes"),
              " ",
              h.span.class("feature-pill-divider").children("•"),
              " ",
              h.span.class("feature-pill").children("Multiple categories"),
              " ",
              h.span.class("feature-pill-divider").children("•"),
              " ",
              h.span.class("feature-pill").children("No signup required")
            )
          )
        ),
        h.section.class("what-you-get").children(
          h.div.class("what-inner").children(
            h.div.class("what-header").children(h.h1("What You'll Learn"), h.p("Everything you need to prepare for technical interviews")),
            h.div.class("what-cards").children(
              h.div.class("what-card").children(
                h.h3("LeetCode Patterns"),
                h.p(
                  "Master the most common interview patterns: arrays, two pointers, sliding window, trees, and more."
                )
              ),
              h.div.class("what-card").children(
                h.h3("Python Fundamentals"),
                h.p(
                  "Solidify your Python knowledge with quizzes on data types, functions, and best practices."
                )
              ),
              h.div.class("what-card").children(
                h.h3("Progress Tracking"),
                h.p("See your improvement over time and know exactly where you stand before interviews.")
              )
            )
          )
        ),
        h.section.id("quizzes").class("help").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(
              h.h1("Available Quizzes"),
              h.p.attr("style", "color: #9aa0aa; margin-top: 0.5rem;").children("Click on any quiz to start practicing")
            ),
            h.div.id("quizzes-loading").class("loading-section").attrs({ style: "min-height: 200px;", hidden: hidden(model.phase !== "loaded") }).children(
              ...(model.phase === "failed"
                ? [
                  h.p.attr("style", "color: #ef4444;").children("Failed to load quizzes. Make sure Convex is running."),
                  h.p.attr("style", "color: #9aa0aa; font-size: 0.85rem;").children("Run: bunx convex dev")
                ]
                : [h.div.class("loading-spinner"), h.p("Loading quizzes...")])
            ),
            h.div.class("quiz-grid").id("quiz-grid").attr("hidden", hidden(model.phase === "loaded" && model.quizzes.length > 0)).children(
              ...model.quizzes.map((quiz) =>
                h.div.key(quiz.id).class("quiz-card").children(
                  h.div.class("quiz-card-header").children(
                    h.h3(quiz.title),
                    h.span.class(`difficulty-badge difficulty-${quiz.difficulty}`).children(quiz.difficulty)
                  ),
                  h.div.class("quiz-card-meta").children(
                    h.span(formatCategoryName(quiz.category)),
                    h.span(`${quiz.questionCount} questions`)
                  ),
                  h.p.class("quiz-card-description").children(quiz.description),
                  h.div.class("quiz-card-footer").children(
                    h.span.class("quiz-status").attr("style", "color: #9aa0aa;").children(`Pass: ${quiz.passingScore}%`),
                    h.button.class("quiz-button quiz-button-primary start-quiz-btn").attr("data-quiz-id", quiz.id)
                      .on("click", M.ClickedStartQuiz({ quizId: quiz.id }))
                      .children("Start Quiz")
                  )
                )
              )
            ),
            h.div.id("no-quizzes").attrs({ hidden: hidden(model.phase === "loaded" && model.quizzes.length === 0), style: "text-align: center; padding: 2rem;" }).children(
              h.p.attr("style", "color: #9aa0aa;").children("No quizzes available yet. Check back soon!")
            )
          )
        ),
        h.section.class("help").attr("style", "padding-top: 0;").children(
          h.div.class("help-inner").attr("style", "text-align: center;").children(
            h.h2.attr("style", "margin-bottom: 1rem;").children("Ready to Get Started?"),
            h.p.attr("style", "color: #9aa0aa; margin-bottom: 1.5rem;").children("Join the Academy to get full access to all quizzes and resources."),
            h.a.class("primary-button").attr("href", "/coaching").children("LEARN ABOUT THE ACADEMY")
          )
        ),
        h.div.class("returning-user-section").children(
          h.p(
            "Already a member? ",
            h.a.id("returning-login-link").attr("href", "#").on("click", () => M.ClickedReturningLogin(), { preventDefault: true }).children("Sign in here")
          )
        )
      ),
      AccessCodeModal(h, {
        props: {
          open: model.modalOpen,
          intro: "Enter the code you received when you joined the Academy.",
          submitLabel: "Access Quiz",
          loadingLabel: "Verifying...",
          strictMigration: false
        },
        onEmit: { LoggedIn: () => M.LoggedIn(), Closed: () => M.ClosedModal() }
      }),
      SiteFooter(h, [
              { label: "Sponsorship", href: "/sponsorship" },
              { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { label: "Instagram", href: "https://www.instagram.com/mattferoz", target: "_blank" },
              { label: "Newsletter", href: "/newsletter" },
              { label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { label: "Terms & Conditions", href: "/terms" },
              { label: "Privacy Policy", href: "/privacy" }
            ])
    )
  }
})
