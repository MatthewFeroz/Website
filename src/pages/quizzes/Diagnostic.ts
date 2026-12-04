import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Head, Mount, UiSchema } from "effect/ui"
import { Html, HtmlHead, HtmlSubscription } from "effect/ui/html"
import { Navbar } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { AppNavigation, storage } from "../../lib/browser.ts"
import { api, convexQuery } from "../../lib/convex.ts"
import quizCss from "../../styles/quiz.css?url"
import { QuizKeys } from "./shared.ts"

const SLIDES = 4
const SWIPE_THRESHOLD = 50

const M = UiSchema.TaggedEnum({
  NeedsLoad: {},
  HasResults: {},
  Loaded: { diagnosticId: Schema.String, questionCount: Schema.String, categoryCount: Schema.String },
  Missing: {},
  Failed: {},
  ClickedStart: {},
  Started: {},
  ClickedArrow: { delta: Schema.Number },
  GoToSlide: { index: Schema.Number },
  Swiped: { delta: Schema.Number },
  PressedArrow: { delta: Schema.Number },
  PickedPreview: { question: Schema.Number, option: Schema.String },
  Done: {}
})

// A finished guest diagnostic goes straight to its results, as before.
const CheckExistingResults = Command.make("CheckExistingResults", {}, () =>
  Effect.sync(() =>
    storage.get(QuizKeys.completed) === "true" && storage.get(QuizKeys.results) ? M.HasResults() : M.NeedsLoad()
  ))

const LoadDiagnostic = Command.make("LoadDiagnostic", {}, () =>
  convexQuery<{ _id: string; totalQuestions: number; sections: Array<unknown> } | null>(
    api.diagnostic.getActiveDiagnostic,
    {}
  ).pipe(
    Effect.map((diagnostic) =>
      diagnostic
        ? M.Loaded({
          diagnosticId: diagnostic._id,
          questionCount: String(diagnostic.totalQuestions),
          categoryCount: String(diagnostic.sections.length)
        })
        : M.Missing()
    ),
    Effect.catch((error) => Effect.logError("Error loading diagnostic:", error).pipe(Effect.as(M.Failed())))
  ))

// Same format as the old page's guest id (a random v4-style UUID).
const generateGuestId = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0
    const v = c === "x" ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })

const StartDiagnostic = Command.make("StartDiagnostic", { args: { diagnosticId: Schema.String } }, ({ diagnosticId }) =>
  Effect.sync(() => {
    if (!storage.get(QuizKeys.guestId)) storage.set(QuizKeys.guestId, generateGuestId())
    storage.remove(QuizKeys.completed)
    storage.remove(QuizKeys.results)
    storage.set(QuizKeys.quizId, diagnosticId)
    return M.Started()
  }))

// Arrow keys move the carousel only while it is on screen.
const ArrowIfCarouselInView = Command.make("ArrowIfCarouselInView", { args: { index: Schema.Number } }, ({ index }) =>
  Effect.sync(() => {
    const rect = document.querySelector(".preview-carousel-section")?.getBoundingClientRect()
    return rect && rect.top < window.innerHeight && rect.bottom > 0 ? M.GoToSlide({ index }) : M.Done()
  }))

/**
 * Drags the track with the pointer (mouse or touch) and reports a swipe
 * past the threshold. The live offset is written straight to the track's
 * style; when the drag ends the style goes back to exactly what the view
 * rendered (which snaps back), so the renderer, which keeps style edits
 * made by other code, applies the next slide's transform itself.
 */
const CarouselDrag = Mount.makeStream("CarouselDrag", {}, (container: HTMLElement) =>
  Stream.callback<{ readonly delta: number }>(Effect.fnUntraced(function*(queue) {
    const track = container.querySelector<HTMLElement>(".carousel-track")
    if (!track) return
    let dragging = false
    let startX = 0
    let currentX = 0
    let rendered: string | null = null
    const index = () => Number(track.dataset.slide ?? "0")
    const start = (e: MouseEvent | TouchEvent) => {
      dragging = true
      startX = "touches" in e ? e.touches[0]!.clientX : e.clientX
      rendered = track.getAttribute("style")
      track.style.transition = "none"
    }
    const move = (e: MouseEvent | TouchEvent) => {
      if (!dragging) return
      currentX = "touches" in e ? e.touches[0]!.clientX : e.clientX
      const percent = ((currentX - startX) / container.offsetWidth) * 100
      track.style.transform = `translateX(${-index() * 100 + percent}%)`
    }
    // Like the old page, a press without a move measures from 0, so a
    // click inside the carousel can count as a swipe to the next slide.
    const end = () => {
      if (!dragging) return
      dragging = false
      const diff = currentX - startX
      const i = index()
      if (rendered === null) track.removeAttribute("style")
      else track.setAttribute("style", rendered)
      if (Math.abs(diff) > SWIPE_THRESHOLD && diff > 0 && i > 0) Queue.offerUnsafe(queue, { delta: -1 })
      else if (Math.abs(diff) > SWIPE_THRESHOLD && diff < 0 && i < SLIDES - 1) Queue.offerUnsafe(queue, { delta: 1 })
      startX = 0
      currentX = 0
    }
    const leave = () => { if (dragging) end() }
    const noDrag = (e: Event) => e.preventDefault()
    yield* Effect.acquireRelease(
      Effect.sync(() => {
        container.addEventListener("touchstart", start, { passive: true })
        container.addEventListener("touchmove", move, { passive: true })
        container.addEventListener("touchend", end)
        container.addEventListener("mousedown", start)
        container.addEventListener("mousemove", move)
        container.addEventListener("mouseup", end)
        container.addEventListener("mouseleave", leave)
        container.addEventListener("dragstart", noDrag)
      }),
      () =>
        Effect.sync(() => {
          container.removeEventListener("touchstart", start)
          container.removeEventListener("touchmove", move)
          container.removeEventListener("touchend", end)
          container.removeEventListener("mousedown", start)
          container.removeEventListener("mousemove", move)
          container.removeEventListener("mouseup", end)
          container.removeEventListener("mouseleave", leave)
          container.removeEventListener("dragstart", noDrag)
        })
    )
  })))

const clampSlide = (index: number) => Math.max(0, Math.min(index, SLIDES - 1))

export const Diagnostic = Html.component({
  name: "Diagnostic",
  model: Schema.Struct({
    phase: Schema.Literals(["idle", "loading", "ready", "missing", "failed"]),
    diagnosticId: Schema.NullOr(Schema.String),
    questionCount: Schema.String,
    categoryCount: Schema.String,
    slide: Schema.Number,
    previewSelected: Schema.Array(Schema.NullOr(Schema.String))
  }),
  message: M
}).make({
  init: ($) =>
    $.set({
      phase: "idle",
      diagnosticId: null,
      questionCount: "--",
      categoryCount: "--",
      slide: 0,
      previewSelected: [null, null, null]
    }).run(CheckExistingResults.make()),
  update: {
    NeedsLoad: ($) => $.evolve({ phase: "loading" }).run(LoadDiagnostic.make()),
    HasResults: ($) => $.run(AppNavigation.DiagnosticResults.push().pipe(Command.asNoop)),
    Loaded: ($, { diagnosticId, questionCount, categoryCount }) =>
      $.evolve({ phase: "ready", diagnosticId, questionCount, categoryCount }),
    Missing: ($) => $.evolve({ phase: "missing" }),
    Failed: ($) => $.evolve({ phase: "failed" }),
    ClickedStart: ($) =>
      $.model.diagnosticId ? $.run(StartDiagnostic.make({ diagnosticId: $.model.diagnosticId })) : $,
    Started: ($) => $.run(AppNavigation.DiagnosticQuiz.push().pipe(Command.asNoop)),
    ClickedArrow: ($, { delta }) => {
      const next = $.model.slide + delta
      return next < 0 || next >= SLIDES ? $ : $.evolve({ slide: next })
    },
    GoToSlide: ($, { index }) => $.evolve({ slide: clampSlide(index) }),
    Swiped: ($, { delta }) => $.evolve({ slide: clampSlide($.model.slide + delta) }),
    PressedArrow: ($, { delta }) => $.run(ArrowIfCarouselInView.make({ index: $.model.slide + delta })),
    PickedPreview: ($, { question, option }) =>
      $.evolve({ previewSelected: $.model.previewSelected.map((o, i) => i === question ? option : o) }),
    Done: ($) => $
  },
  subscriptions: () => [
    HtmlSubscription.onDocument("keydown", ({ key }) =>
      key === "ArrowLeft"
        ? M.PressedArrow({ delta: -1 })
        : key === "ArrowRight"
        ? M.PressedArrow({ delta: 1 })
        : undefined)
  ],
  head: () => [
    Head.title("Free Diagnostic Quiz | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Take our free diagnostic quiz to assess your coding skills and get personalized recommendations" }),
    HtmlHead.link({ rel: "stylesheet", href: quizCss })
  ],
  view: (h, model) => {
    return h.div.class("page").children(
      Navbar(h, { props: { pinned: true, desktop: [
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Dropdown", label: "Learning", items: [{ label: "100 Hours Back AI Roadmap", href: "/roadmap" }] },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" },
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" }
            ] } }),
      h.main(
        h.section.class("diagnostic-hero").children(
          h.div.class("diagnostic-hero-inner").children(
            h.div.class("diagnostic-badge").children("FREE ASSESSMENT"),
            h.h1("Discover Your Skill Level"),
            h.p(
              "Take our comprehensive diagnostic quiz to assess your Python and LeetCode skills. Get personalized recommendations based on your results."
            ),
            h.div.class("diagnostic-features").children(
              h.div.class("diagnostic-feature").children(h.span.class("feature-icon-small").children("~25"), " ", h.span("Minutes")),
              h.div.class("diagnostic-feature").children(
                h.span.class("feature-icon-small").id("question-count").children(model.questionCount),
                " ",
                h.span("Questions")
              ),
              h.div.class("diagnostic-feature").children(
                h.span.class("feature-icon-small").id("category-count").children(model.categoryCount),
                " ",
                h.span("Categories")
              )
            )
          )
        ),
        h.section.class("preview-carousel-section").children(
          h.h3("Try a few questions"),
          h.div.class("carousel-container").onMount(CarouselDrag().pipe(Mount.map(({ delta }) => M.Swiped({ delta })))).children(
            h.div.class("carousel-track").id("carousel-track")
              .attr("data-slide", String(model.slide))
              .style({ transition: "transform 0.3s ease-out", transform: `translateX(-${model.slide * 100}%)` }).children(
              h.div.class("carousel-card preview-question").children(
                h.div.class("preview-question-header").children(
                  h.span.class("preview-category").children("Python Fundamentals"),
                  " ",
                  h.span.class("difficulty-badge difficulty-easy").children("Easy")
                ),
                h.p.class("preview-question-text").children("What is the output of ", h.code("type([])"), " in Python?"),
                h.div.class("preview-options").children(
                  h.button.class("preview-option", model.previewSelected[0] === "a" && "selected").attr("data-option", "a")
                    .on("click", M.PickedPreview({ question: 0, option: "a" })).children(
                    h.span.class("preview-option-letter").children("A"),
                    " ",
                    h.span.class("preview-option-text").children("<class 'array'>")
                  ),
                  " ",
                  h.button.class("preview-option", model.previewSelected[0] === "b" && "selected").attr("data-option", "b")
                    .on("click", M.PickedPreview({ question: 0, option: "b" })).children(
                    h.span.class("preview-option-letter").children("B"),
                    " ",
                    h.span.class("preview-option-text").children("<class 'list'>")
                  ),
                  " ",
                  h.button.class("preview-option", model.previewSelected[0] === "c" && "selected").attr("data-option", "c")
                    .on("click", M.PickedPreview({ question: 0, option: "c" })).children(
                    h.span.class("preview-option-letter").children("C"),
                    " ",
                    h.span.class("preview-option-text").children("<class 'tuple'>")
                  ),
                  " ",
                  h.button.class("preview-option", model.previewSelected[0] === "d" && "selected").attr("data-option", "d")
                    .on("click", M.PickedPreview({ question: 0, option: "d" })).children(
                    h.span.class("preview-option-letter").children("D"),
                    " ",
                    h.span.class("preview-option-text").children("<class 'set'>")
                  )
                )
              ),
              h.div.class("carousel-card preview-question").children(
                h.div.class("preview-question-header").children(
                  h.span.class("preview-category").children("Data Structures"),
                  " ",
                  h.span.class("difficulty-badge difficulty-easy").children("Easy")
                ),
                h.p.class("preview-question-text").children("Which data structure follows the Last-In-First-Out (LIFO) principle?"),
                h.div.class("preview-options").children(
                  h.button.class("preview-option", model.previewSelected[1] === "a" && "selected").attr("data-option", "a")
                    .on("click", M.PickedPreview({ question: 1, option: "a" })).children(
                    h.span.class("preview-option-letter").children("A"),
                    " ",
                    h.span.class("preview-option-text").children("Queue")
                  ),
                  " ",
                  h.button.class("preview-option", model.previewSelected[1] === "b" && "selected").attr("data-option", "b")
                    .on("click", M.PickedPreview({ question: 1, option: "b" })).children(
                    h.span.class("preview-option-letter").children("B"),
                    " ",
                    h.span.class("preview-option-text").children("Stack")
                  ),
                  " ",
                  h.button.class("preview-option", model.previewSelected[1] === "c" && "selected").attr("data-option", "c")
                    .on("click", M.PickedPreview({ question: 1, option: "c" })).children(
                    h.span.class("preview-option-letter").children("C"),
                    " ",
                    h.span.class("preview-option-text").children("Linked List")
                  ),
                  " ",
                  h.button.class("preview-option", model.previewSelected[1] === "d" && "selected").attr("data-option", "d")
                    .on("click", M.PickedPreview({ question: 1, option: "d" })).children(
                    h.span.class("preview-option-letter").children("D"),
                    " ",
                    h.span.class("preview-option-text").children("Tree")
                  )
                )
              ),
              h.div.class("carousel-card preview-question").children(
                h.div.class("preview-question-header").children(
                  h.span.class("preview-category").children("Algorithms"),
                  " ",
                  h.span.class("difficulty-badge difficulty-medium").children("Medium")
                ),
                h.p.class("preview-question-text").children("What is the time complexity of binary search?"),
                h.div.class("preview-options").children(
                  h.button.class("preview-option", model.previewSelected[2] === "a" && "selected").attr("data-option", "a")
                    .on("click", M.PickedPreview({ question: 2, option: "a" })).children(
                    h.span.class("preview-option-letter").children("A"),
                    " ",
                    h.span.class("preview-option-text").children("O(n)")
                  ),
                  " ",
                  h.button.class("preview-option", model.previewSelected[2] === "b" && "selected").attr("data-option", "b")
                    .on("click", M.PickedPreview({ question: 2, option: "b" })).children(
                    h.span.class("preview-option-letter").children("B"),
                    " ",
                    h.span.class("preview-option-text").children("O(n log n)")
                  ),
                  " ",
                  h.button.class("preview-option", model.previewSelected[2] === "c" && "selected").attr("data-option", "c")
                    .on("click", M.PickedPreview({ question: 2, option: "c" })).children(
                    h.span.class("preview-option-letter").children("C"),
                    " ",
                    h.span.class("preview-option-text").children("O(log n)")
                  ),
                  " ",
                  h.button.class("preview-option", model.previewSelected[2] === "d" && "selected").attr("data-option", "d")
                    .on("click", M.PickedPreview({ question: 2, option: "d" })).children(
                    h.span.class("preview-option-letter").children("D"),
                    " ",
                    h.span.class("preview-option-text").children("O(1)")
                  )
                )
              ),
              h.div.class("carousel-card cta-card").children(
                h.div.class("cta-card-content").children(
                  h.span.class("cta-icon").children("🎯"),
                  h.h4("Ready for the full assessment?"),
                  h.p("Continue with 17 more questions to discover your skill level"),
                  h.button.class("primary-button carousel-start-btn").id("carousel-start-btn").on("click", M.ClickedStart()).children("Start Free Assessment")
                )
              )
            )
          ),
          h.div.class("carousel-nav").children(
            h.button.class("carousel-btn carousel-prev").id("carousel-prev")
              .attrs({ "aria-label": "Previous", disabled: model.slide === 0 ? "" : undefined })
              .on("click", M.ClickedArrow({ delta: -1 })).children(h.span("←")),
            h.div.class("carousel-dots").id("carousel-dots").children(
              h.button.class("carousel-dot", model.slide === 0 && "active").attrs({ "data-index": "0", "aria-label": "Go to slide 1" })
                .on("click", M.GoToSlide({ index: 0 })),
              " ",
              h.button.class("carousel-dot", model.slide === 1 && "active").attrs({ "data-index": "1", "aria-label": "Go to slide 2" })
                .on("click", M.GoToSlide({ index: 1 })),
              " ",
              h.button.class("carousel-dot", model.slide === 2 && "active").attrs({ "data-index": "2", "aria-label": "Go to slide 3" })
                .on("click", M.GoToSlide({ index: 2 })),
              " ",
              h.button.class("carousel-dot", model.slide === 3 && "active").attrs({ "data-index": "3", "aria-label": "Go to slide 4" })
                .on("click", M.GoToSlide({ index: 3 }))
            ),
            h.button.class("carousel-btn carousel-next").id("carousel-next")
              .attrs({ "aria-label": "Next", disabled: model.slide === SLIDES - 1 ? "" : undefined })
              .on("click", M.ClickedArrow({ delta: 1 })).children(h.span("→"))
          )
        ),
        h.section.class("diagnostic-cta-section").id("start-section").children(
          h.button.class("primary-button diagnostic-start-btn").id("start-diagnostic")
            .attr("disabled", model.phase === "missing" ? "" : undefined)
            .on("click", M.ClickedStart())
            .children(model.phase === "missing" ? "Coming Soon" : "Start Free Assessment"),
          h.p.class("diagnostic-note").children("No account required. Results saved locally.")
        ),
        h.section.class("diagnostic-info").children(
          h.div.class("diagnostic-info-inner").children(
            h.h2("What You'll Learn"),
            h.div.class("info-cards").children(
              h.div.class("info-card").children(
                h.div.class("info-icon").children("1"),
                h.h3("Your Skill Level"),
                h.p(
                  "Get an overall assessment: Beginner, Intermediate, or Advanced based on your performance."
                )
              ),
              h.div.class("info-card").children(
                h.div.class("info-icon").children("2"),
                h.h3("Category Breakdown"),
                h.p("See how you perform in each area: Python basics, data structures, algorithms, and more.")
              ),
              h.div.class("info-card").children(
                h.div.class("info-icon").children("3"),
                h.h3("Personalized Path"),
                h.p("Receive recommendations on what to study next based on your weak areas.")
              )
            )
          )
        ),
        h.section.id("loading-section").class("loading-section")
          .attrs({ style: "min-height: 100px;", hidden: model.phase === "loading" ? undefined : "" }).children(h.div.class("loading-spinner"), h.p("Loading diagnostic...")),
        h.section.id("error-section").attr("hidden", model.phase === "missing" || model.phase === "failed" ? undefined : "").children(
          h.div.class("diagnostic-info-inner").attr("style", "text-align: center;").children(
            h.p.id("error-message").attr("style", "color: #ef4444;").children(
              model.phase === "failed" ? "Failed to load diagnostic. Please try again later." : "No diagnostic quiz available at this time."
            ),
            h.a.class("secondary-button").attrs({ href: "/quizzes", style: "margin-top: 1rem;" }).children("Browse Quizzes")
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
