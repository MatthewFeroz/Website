import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { AppNavigation, storage } from "../../lib/browser.ts"
import { api, convexMutation, convexQuery } from "../../lib/convex.ts"
import quizCss from "../../styles/quiz.css?url"
import { QuizKeys, quizSession } from "./shared.ts"

const LETTERS = ["A", "B", "C", "D", "E", "F"]

// One question, flattened out of its section as the old page did.
const FlatQuestion = Schema.Struct({
  id: Schema.String,
  question: Schema.String,
  options: Schema.Array(Schema.String),
  difficulty: Schema.String,
  category: Schema.String,
  categoryDisplayName: Schema.String,
  sectionIndex: Schema.Number,
  questionIndexInSection: Schema.Number,
  totalInSection: Schema.Number
})

const Answer = Schema.Struct({ category: Schema.String, selectedOptionIndex: Schema.Number })

const M = UiSchema.TaggedEnum({
  Loaded: {
    diagnosticQuizId: Schema.String,
    guestId: Schema.NullOr(Schema.String),
    userId: Schema.NullOr(Schema.String),
    title: Schema.String,
    questions: Schema.Array(FlatQuestion),
    startTime: Schema.Number
  },
  Leave: {},
  SelectedAnswer: { index: Schema.Number },
  ClickedPrev: {},
  ClickedNext: {},
  ClickedSubmit: {},
  ConfirmedSubmit: {},
  Submitted: {},
  SubmitFailed: {},
  Done: {}
})

interface DiagnosticResponse {
  _id: string
  title: string
  sections: Array<{
    category: string
    categoryDisplayName: string
    questions: Array<{ id: string; question: string; options: Array<string>; difficulty: string }>
  }>
}

const alertUser = (text: string) => Effect.sync(() => window.alert(text))

// Reads the started diagnostic from storage and loads its questions. Any
// problem sends the visitor back to the diagnostic landing page, as before.
const LoadDiagnostic = Command.make("LoadDiagnostic", {}, () =>
  Effect.gen(function*() {
    const diagnosticQuizId = storage.get(QuizKeys.quizId)
    if (!diagnosticQuizId) return M.Leave()
    const diagnostic = yield* convexQuery<DiagnosticResponse | null>(api.diagnostic.getActiveDiagnostic, {})
    if (!diagnostic || diagnostic._id !== diagnosticQuizId) {
      yield* alertUser("Diagnostic quiz not found")
      return M.Leave()
    }
    const questions = diagnostic.sections.flatMap((section, sectionIndex) =>
      section.questions.map((q, questionIndexInSection) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        difficulty: q.difficulty,
        category: section.category,
        categoryDisplayName: section.categoryDisplayName,
        sectionIndex,
        questionIndexInSection,
        totalInSection: section.questions.length
      }))
    )
    return M.Loaded({
      diagnosticQuizId,
      guestId: storage.get(QuizKeys.guestId),
      userId: quizSession.userId(),
      title: diagnostic.title,
      questions,
      startTime: Date.now()
    })
  }).pipe(
    Effect.catch((error) =>
      Effect.logError("Error loading diagnostic:", error).pipe(
        Effect.andThen(alertUser("Error loading diagnostic. Please try again.")),
        Effect.as(M.Leave())
      )
    )
  ))

const ConfirmSubmit = Command.make(
  "ConfirmSubmit",
  { args: { answered: Schema.Number, total: Schema.Number } },
  ({ answered, total }) =>
    Effect.sync(() =>
      window.confirm(`You've only answered ${answered} of ${total} questions. Submit anyway?`)
        ? M.ConfirmedSubmit()
        : M.Done()
    )
)

const SubmitDiagnostic = Command.make(
  "SubmitDiagnostic",
  {
    args: {
      diagnosticQuizId: Schema.String,
      guestId: Schema.NullOr(Schema.String),
      userId: Schema.NullOr(Schema.String),
      answers: Schema.Record(Schema.String, Answer),
      startTime: Schema.Number
    }
  },
  ({ diagnosticQuizId, guestId, userId, answers, startTime }) =>
    Effect.gen(function*() {
      const results = yield* convexMutation<{ success: boolean; error?: string }>(api.diagnostic.submitDiagnostic, {
        diagnosticQuizId,
        guestId: userId ? undefined : guestId ?? undefined,
        userId: userId || undefined,
        answers: Object.entries(answers).map(([questionId, data]) => ({
          questionId,
          category: data.category,
          selectedOptionIndex: data.selectedOptionIndex
        })),
        timeSpentSeconds: Math.round((Date.now() - startTime) / 1000)
      })
      if (!results.success) {
        yield* alertUser(results.error || "Error submitting diagnostic")
        return M.SubmitFailed()
      }
      storage.set(QuizKeys.completed, "true")
      storage.set(QuizKeys.results, JSON.stringify(results))
      return M.Submitted()
    }).pipe(
      Effect.catch((error) =>
        Effect.logError("Error submitting diagnostic:", error).pipe(
          Effect.andThen(alertUser("Error submitting diagnostic. Please try again.")),
          Effect.as(M.SubmitFailed())
        )
      )
    )
)

const submit = (model: {
  readonly diagnosticQuizId: string
  readonly guestId: string | null
  readonly userId: string | null
  readonly answers: { readonly [id: string]: typeof Answer.Type }
  readonly startTime: number
}) =>
  SubmitDiagnostic.make({
    diagnosticQuizId: model.diagnosticQuizId,
    guestId: model.guestId,
    userId: model.userId,
    answers: model.answers,
    startTime: model.startTime
  })

export const DiagnosticQuiz = Html.component({
  name: "DiagnosticQuiz",
  model: Schema.Struct({
    phase: Schema.Literals(["loading", "ready"]),
    diagnosticQuizId: Schema.String,
    guestId: Schema.NullOr(Schema.String),
    userId: Schema.NullOr(Schema.String),
    title: Schema.String,
    questions: Schema.Array(FlatQuestion),
    current: Schema.Number,
    answers: Schema.Record(Schema.String, Answer),
    startTime: Schema.Number,
    submitting: Schema.Boolean
  }),
  message: M
}).make({
  init: ($) =>
    $.set({
      phase: "loading",
      diagnosticQuizId: "",
      guestId: null,
      userId: null,
      title: "Diagnostic Assessment",
      questions: [],
      current: 0,
      answers: {},
      startTime: 0,
      submitting: false
    }).run(LoadDiagnostic.make()),
  update: {
    Loaded: ($, loaded) =>
      $.evolve({
        phase: "ready",
        diagnosticQuizId: loaded.diagnosticQuizId,
        guestId: loaded.guestId,
        userId: loaded.userId,
        title: loaded.title,
        questions: loaded.questions,
        startTime: loaded.startTime
      }),
    Leave: ($) => $.run(AppNavigation.Diagnostic.push().pipe(Command.asNoop)),
    SelectedAnswer: ($, { index }) => {
      const question = $.model.questions[$.model.current]
      if (!question) return $
      // Spread keeps first-answer order, which the submitted list follows.
      return $.evolve({
        answers: { ...$.model.answers, [question.id]: { category: question.category, selectedOptionIndex: index } }
      })
    },
    ClickedPrev: ($) => $.model.current > 0 ? $.evolve({ current: $.model.current - 1 }) : $,
    ClickedNext: ($) => $.model.current < $.model.questions.length - 1 ? $.evolve({ current: $.model.current + 1 }) : $,
    ClickedSubmit: ($) => {
      if ($.model.submitting) return $
      const answered = Object.keys($.model.answers).length
      const total = $.model.questions.length
      return answered < total
        ? $.run(ConfirmSubmit.make({ answered, total }))
        : $.evolve({ submitting: true }).run(submit($.model))
    },
    ConfirmedSubmit: ($) => $.model.submitting ? $ : $.evolve({ submitting: true }).run(submit($.model)),
    Submitted: ($) => $.run(AppNavigation.DiagnosticResults.push().pipe(Command.asNoop)),
    SubmitFailed: ($) => $.evolve({ submitting: false }),
    Done: ($) => $
  },
  head: () => [
    Head.title("Diagnostic Quiz | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Complete the diagnostic quiz to assess your skills" }),
    HtmlHead.link({ rel: "stylesheet", href: quizCss })
  ],
  view: (h, model) => {
    const total = model.questions.length
    const question = model.questions[model.current]
    const answered = Object.keys(model.answers).length
    const sectionStart = question ? model.questions.findIndex((q) => q.sectionIndex === question.sectionIndex) : 0
    return h.div.class("page").children(
      Navbar(h, { props: { pinned: true, desktop: [
              { _tag: "Link", label: "Back to Overview", href: "/quizzes/diagnostic" }
            ] } }),
      h.main(
        h.section.id("loading-section").class("loading-section").attr("hidden", model.phase === "ready" ? "" : undefined).children(h.div.class("loading-spinner"), h.p("Loading diagnostic quiz...")),
        h.section.id("quiz-section").class("quiz-container").attr("hidden", model.phase === "ready" ? undefined : "").children(
          h.div.class("quiz-container-inner").children(
            h.div.class("quiz-header").children(
              h.h1.id("quiz-title").children(model.title),
              h.div.class("quiz-meta").children(h.span.id("quiz-category").children(question ? question.categoryDisplayName : "Loading section..."))
            ),
            h.div.class("section-banner", question?.questionIndexInSection === 0 && "section-banner-visible").id("section-banner").children(
              h.div.class("section-badge").children("SECTION"),
              h.h2.id("section-name").children(question ? question.categoryDisplayName : "Python Fundamentals"),
              h.p.id("section-questions").children(
                question
                  ? `Questions ${sectionStart + 1}-${sectionStart + question.totalInSection} of ${total}`
                  : "Questions 1-5 of 20"
              )
            ),
            h.div.class("quiz-progress").children(
              h.div.class("quiz-progress-bar").children(h.div.class("quiz-progress-fill").id("progress-fill")
                  .style(question ? { width: `${((model.current + 1) / total) * 100}%` } : {})),
              h.div.class("quiz-progress-text").children(
                h.span(
                  "Question ",
                  h.span.id("current-question").children(String(model.current + 1)),
                  " of ",
                  h.span.id("total-questions").children(String(total))
                ),
                " ",
                h.span.id("answered-count").children(`${answered} answered`)
              )
            ),
            h.div.class("question-card").id("question-card").children(
              h.div.class("question-header").children(
                h.div.class("question-number").id("question-number").children(`Question ${model.current + 1}`),
                (question
                  ? h.div.class(`difficulty-badge difficulty-${question.difficulty}`).id("question-difficulty").children(question.difficulty)
                  : h.div.class("difficulty-badge").id("question-difficulty").children("easy"))
              ),
              h.div.class("question-text").id("question-text").children(question?.question ?? ""),
              h.div.class("answer-options").id("answer-options").children(
                ...(question
                  ? question.options.map((option, index) =>
                    h.div.key(`${question.id}-${index}`)
                      .class("answer-option", model.answers[question.id]?.selectedOptionIndex === index && "selected")
                      .attr("data-index", String(index))
                      .on("click", M.SelectedAnswer({ index }))
                      .children(h.span.class("option-letter").children(LETTERS[index] ?? ""), " ", h.span.class("option-text").children(option))
                  )
                  : [])
              )
            ),
            h.div.class("quiz-actions").children(
              h.button.class("prev-button").id("prev-button").attr("disabled", model.current === 0 ? "" : undefined)
                .on("click", M.ClickedPrev()).children("Previous"),
              " ",
              h.button.class("next-button").id("next-button").attr("hidden", total > 0 && model.current === total - 1 ? "" : undefined)
                .on("click", M.ClickedNext()).children("Next"),
              " ",
              h.button.class("submit-button").id("submit-button")
                .attrs({ hidden: total > 0 && model.current === total - 1 ? undefined : "", disabled: model.submitting ? "" : undefined })
                .on("click", M.ClickedSubmit())
                .children(model.submitting ? "Submitting..." : "Submit Quiz")
            )
          )
        )
      ),
      SiteFooter(h, [
              { label: "Sponsorship", href: "/sponsorship" },
              { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { label: "Newsletter", href: "/newsletter" },
              { label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" }
            ])
    )
  }
})
