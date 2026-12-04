import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { AppNavigation } from "../../lib/browser.ts"
import { api, convexMutation, convexQuery } from "../../lib/convex.ts"
import { liveSearch } from "../../lib/search.ts"
import quizCss from "../../styles/quiz.css?url"
import { formatCategoryName, quizSession } from "./shared.ts"

const LETTERS = ["A", "B", "C", "D", "E", "F"]

const Question = Schema.Struct({ id: Schema.String, question: Schema.String, options: Schema.Array(Schema.String) })
const LoadedQuiz = Schema.Struct({
  title: Schema.String,
  category: Schema.String,
  difficulty: Schema.String,
  passingScore: Schema.Number,
  questions: Schema.Array(Question)
})
type LoadedQuiz = typeof LoadedQuiz.Type

const Answer = Schema.Struct({ questionId: Schema.String, selectedOptionIndex: Schema.Number })
type Answer = typeof Answer.Type

const ReviewItem = Schema.Struct({
  question: Schema.String,
  options: Schema.Array(Schema.String),
  correctOptionIndex: Schema.Number,
  selectedOptionIndex: Schema.Number,
  isCorrect: Schema.Boolean,
  explanation: Schema.NullOr(Schema.String)
})
const Results = Schema.Struct({
  passed: Schema.Boolean,
  score: Schema.Number,
  correctCount: Schema.Number,
  totalQuestions: Schema.Number,
  passingScore: Schema.Number,
  results: Schema.Array(ReviewItem)
})
type Results = typeof Results.Type

const M = UiSchema.TaggedEnum({
  ReceivedId: { id: Schema.NullOr(Schema.String) },
  LoadedQuiz: { quiz: LoadedQuiz, startedAt: Schema.Number },
  NotLoggedIn: {},
  LeftForDashboard: {},
  SelectedAnswer: { index: Schema.Number },
  ClickedPrev: {},
  ClickedNext: {},
  ClickedSubmit: {},
  ConfirmedSubmit: {},
  Submitted: { results: Results },
  FailedSubmit: {},
  ClickedReview: {},
  Done: {}
})

// Loads the quiz for a signed-in quiz user. A missing quiz or a failed load
// alerts and leaves for the dashboard, as before.
const LoadQuiz = Command.make("LoadQuiz", { args: { quizId: Schema.String }, mode: "switch" }, ({ quizId }) =>
  Effect.gen(function*() {
    if (!quizSession.userId()) return M.NotLoggedIn()
    const quiz = yield* convexQuery<
      {
        title: string
        category: string
        difficulty: string
        passingScore: number
        questions: Array<{ id: string; question: string; options: Array<string> }>
      } | null
    >(api.quizzes.getQuizForTaking, { quizId })
    if (!quiz) {
      window.alert("Quiz not found")
      return M.LeftForDashboard()
    }
    return M.LoadedQuiz({
      quiz: {
        title: quiz.title,
        category: quiz.category,
        difficulty: quiz.difficulty,
        passingScore: quiz.passingScore,
        questions: quiz.questions.map((q) => ({ id: q.id, question: q.question, options: q.options }))
      },
      startedAt: Date.now()
    })
  }).pipe(
    Effect.catch((error) =>
      Effect.logError("Error loading quiz:", error).pipe(
        Effect.andThen(Effect.sync(() => window.alert("Error loading quiz. Please try again."))),
        Effect.as(M.LeftForDashboard())
      )
    )
  ))

const ConfirmPartialSubmit = Command.make(
  "ConfirmPartialSubmit",
  { args: { answered: Schema.Number, total: Schema.Number } },
  ({ answered, total }) =>
    Effect.sync(() =>
      window.confirm(`You've only answered ${answered} of ${total} questions. Submit anyway?`)
        ? M.ConfirmedSubmit()
        : M.Done()
    )
)

const SubmitQuiz = Command.make(
  "SubmitQuiz",
  { args: { quizId: Schema.String, answers: Schema.Array(Answer), startedAt: Schema.Number } },
  ({ quizId, answers, startedAt }) =>
    Effect.gen(function*() {
      const userId = quizSession.userId()
      const timeSpent = Math.round((Date.now() - startedAt) / 1000)
      // Same order as the old page, which listed an answers object's entries.
      const byQuestion: Record<string, number> = {}
      for (const a of answers) byQuestion[a.questionId] = a.selectedOptionIndex
      const result = yield* convexMutation<
        {
          success: boolean
          error?: string
          passed: boolean
          score: number
          correctCount: number
          totalQuestions: number
          passingScore: number
          results: Array<{
            question: string
            options: Array<string>
            correctOptionIndex: number
            selectedOptionIndex: number
            isCorrect: boolean
            explanation?: string | null
          }>
        }
      >(api.quizzes.submitQuiz, {
        userId,
        quizId,
        answers: Object.entries(byQuestion).map(([questionId, selectedOptionIndex]) => ({ questionId, selectedOptionIndex })),
        timeSpentSeconds: timeSpent
      })
      if (!result.success) {
        window.alert(result.error || "Error submitting quiz")
        return M.FailedSubmit()
      }
      return M.Submitted({
        results: {
          passed: result.passed,
          score: result.score,
          correctCount: result.correctCount,
          totalQuestions: result.totalQuestions,
          passingScore: result.passingScore,
          results: result.results.map((r) => ({
            question: r.question,
            options: r.options,
            correctOptionIndex: r.correctOptionIndex,
            selectedOptionIndex: r.selectedOptionIndex,
            isCorrect: r.isCorrect,
            explanation: r.explanation ?? null
          }))
        }
      })
    }).pipe(
      Effect.catch((error) =>
        Effect.logError("Error submitting quiz:", error).pipe(
          Effect.andThen(Effect.sync(() => window.alert("Error submitting quiz. Please try again."))),
          Effect.as(M.FailedSubmit())
        )
      )
    )
)

const Model = Schema.Struct({
  phase: Schema.Literals(["loading", "quiz", "results", "review"]),
  quizId: Schema.NullOr(Schema.String),
  quiz: Schema.NullOr(LoadedQuiz),
  current: Schema.Number,
  answers: Schema.Array(Answer),
  startedAt: Schema.Number,
  submitting: Schema.Boolean,
  results: Schema.NullOr(Results)
})

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const Quiz = Html.component({
  name: "Quiz",
  props: Schema.Struct({ id: Schema.NullOr(Schema.String) }),
  model: Model,
  message: M
}).make({
  init: () => ({
    phase: "loading" as const,
    quizId: null,
    quiz: null,
    current: 0,
    answers: [],
    startedAt: 0,
    submitting: false,
    results: null
  }),
  update: {
    ReceivedId: ($, { id }) => {
      if (id === null) return $.run(AppNavigation.QuizDashboard.push().pipe(Command.asNoop))
      if (id === $.model.quizId) return $
      return $.evolve({ phase: "loading", quizId: id, quiz: null, current: 0, answers: [], submitting: false, results: null })
        .run(LoadQuiz.make({ quizId: id }))
    },
    LoadedQuiz: ($, { quiz, startedAt }) => $.evolve({ phase: "quiz", quiz, startedAt }),
    NotLoggedIn: ($) => $.run(AppNavigation.Quizzes.push().pipe(Command.asNoop)),
    LeftForDashboard: ($) => $.run(AppNavigation.QuizDashboard.push().pipe(Command.asNoop)),
    SelectedAnswer: ($, { index }) => {
      const question = $.model.quiz?.questions[$.model.current]
      if (!question) return $
      const answers = $.model.answers
      const existing = answers.some((a) => a.questionId === question.id)
      return $.evolve({
        answers: existing
          ? answers.map((a) => a.questionId === question.id ? { ...a, selectedOptionIndex: index } : a)
          : [...answers, { questionId: question.id, selectedOptionIndex: index }]
      })
    },
    ClickedPrev: ($) => $.model.current > 0 ? $.evolve({ current: $.model.current - 1 }) : $,
    ClickedNext: ($) =>
      $.model.quiz && $.model.current < $.model.quiz.questions.length - 1 ? $.evolve({ current: $.model.current + 1 }) : $,
    ClickedSubmit: ($) => {
      const quiz = $.model.quiz
      if (!quiz || $.model.submitting) return $
      const answered = $.model.answers.length
      const total = quiz.questions.length
      return answered < total
        ? $.run(ConfirmPartialSubmit.make({ answered, total }))
        : $.evolve({ submitting: true }).run(
          SubmitQuiz.make({ quizId: $.model.quizId ?? "", answers: $.model.answers, startedAt: $.model.startedAt })
        )
    },
    ConfirmedSubmit: ($) =>
      $.model.submitting ? $ : $.evolve({ submitting: true }).run(
        SubmitQuiz.make({ quizId: $.model.quizId ?? "", answers: $.model.answers, startedAt: $.model.startedAt })
      ),
    Submitted: ($, { results }) => $.evolve({ submitting: false, phase: "results", results }),
    FailedSubmit: ($) => $.evolve({ submitting: false }),
    ClickedReview: ($) => $.evolve({ phase: "review" }),
    Done: ($) => $
  },
  subscriptions: ({ props }) => [
    liveSearch(props.id, (route) => M.ReceivedId({ id: route._tag === "Quiz" ? route.search.id ?? null : null }))
  ],
  head: () => [
    Head.title("Take Quiz | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Take a quiz to test your skills" }),
    HtmlHead.link({ rel: "stylesheet", href: quizCss })
  ],
  view: (h, model) => {
    const quiz: LoadedQuiz | null = model.quiz
    const total = quiz?.questions.length ?? 0
    const question = quiz?.questions[model.current]
    const selected = question ? model.answers.find((a) => a.questionId === question.id)?.selectedOptionIndex : undefined
    const isLast = quiz !== null && model.current === total - 1
    const results: Results | null = model.results
    const hidden = (show: boolean) => show ? undefined : ""
    return h.div.class("page").children(
      Navbar(h, { props: { pinned: true, desktop: [
              { _tag: "Link", label: "Dashboard", href: "/quizzes/dashboard" },
              { _tag: "Link", label: "Resources", href: "/quizzes/resources" }
            ] } }),
      h.main(
        h.section.id("loading-section").class("loading-section").attr("hidden", hidden(model.phase === "loading"))
          .children(h.div.class("loading-spinner"), h.p("Loading quiz...")),
        h.section.id("quiz-section").class("quiz-container").attr("hidden", hidden(model.phase === "quiz")).children(
          h.div.class("quiz-container-inner").children(
            h.div.class("quiz-header").children(
              h.h1.id("quiz-title").children(quiz ? quiz.title : "Loading..."),
              h.div.class("quiz-meta").children(
                h.span.id("quiz-category").children(quiz ? formatCategoryName(quiz.category) : ""),
                " ",
                h.span.id("quiz-difficulty").children(quiz ? capitalize(quiz.difficulty) : ""),
                " ",
                h.span.id("quiz-passing").children("Passing: ", h.span.id("passing-score").children(quiz ? String(quiz.passingScore) : ""), "%")
              )
            ),
            h.div.class("quiz-progress").children(
              h.div.class("quiz-progress-bar").children(
                h.div.class("quiz-progress-fill").id("progress-fill")
                  .style(quiz ? { width: ((model.current + 1) / total) * 100 + "%" } : {})
              ),
              h.div.class("quiz-progress-text").children(
                h.span(
                  "Question ",
                  h.span.id("current-question").children(String(model.current + 1)),
                  " of ",
                  h.span.id("total-questions").children(String(total))
                ),
                " ",
                h.span.id("answered-count").children(model.answers.length + " answered")
              )
            ),
            h.div.class("question-card").id("question-card").children(
              h.div.class("question-number").id("question-number").children(`Question ${model.current + 1}`),
              h.div.class("question-text").id("question-text").children(question?.question ?? ""),
              h.div.class("answer-options").id("answer-options").children(
                ...(question?.options ?? []).map((option, index) =>
                  h.div.key(`${question!.id}-${index}`).class("answer-option", selected === index && "selected")
                    .attr("data-index", String(index))
                    .on("click", M.SelectedAnswer({ index }))
                    .children(h.span.class("option-letter").children(LETTERS[index] ?? ""), " ", h.span.class("option-text").children(option))
                )
              )
            ),
            h.div.class("quiz-actions").children(
              h.button.class("prev-button").id("prev-button").attr("disabled", model.current === 0 ? "" : undefined)
                .on("click", M.ClickedPrev()).children("← Previous"),
              " ",
              h.button.class("next-button").id("next-button").attr("hidden", isLast ? "" : undefined)
                .on("click", M.ClickedNext()).children("Next →"),
              " ",
              h.button.class("submit-button").id("submit-button")
                .attrs({ hidden: isLast ? undefined : "", disabled: model.submitting ? "" : undefined })
                .on("click", M.ClickedSubmit()).children(model.submitting ? "Submitting..." : "Submit Quiz")
            )
          )
        ),
        h.section.id("results-section").class("results-section").attr("hidden", hidden(model.phase === "results")).children(
          h.div.class("results-inner").children(
            h.div.class("results-icon").id("results-icon").children(results ? (results.passed ? "🎉" : "💪") : ""),
            h.h1.class("results-title", results && (results.passed ? "passed" : "failed")).id("results-title")
              .children(results ? (results.passed ? "Congratulations!" : "Keep Practicing!") : ""),
            h.div.class("results-score").id("results-score").children(results ? results.score + "%" : ""),
            h.p.class("results-detail").id("results-detail").children(
              results
                ? `You got ${results.correctCount} out of ${results.totalQuestions} questions correct. Passing score: ${results.passingScore}%`
                : ""
            ),
            h.div.class("results-actions").children(
              h.a.class("primary-button").attr("href", "/quizzes/dashboard").children("Back to Dashboard"),
              " ",
              h.button.class("secondary-button").id("review-button").on("click", M.ClickedReview()).children("Review Answers")
            )
          )
        ),
        h.section.id("review-section").class("quiz-container").attr("hidden", hidden(model.phase === "review")).children(
          h.div.class("quiz-container-inner").children(
            h.div.class("quiz-header").children(
              h.h1("Review Your Answers"),
              h.p.class("text-muted").children("See what you got right and wrong")
            ),
            h.div.id("review-questions").children(
              ...(model.phase === "review" && results ? results.results : []).map((result, index) =>
                h.div.key(String(index)).class("question-card review-question-card").children(
                  h.div.class("question-number").children(`Question ${index + 1} ${result.isCorrect ? "✓" : "✗"}`),
                  " ",
                  h.div.class("question-text").children(result.question),
                  " ",
                  h.div.class("answer-options answer-options-disabled").children(
                    ...result.options.map((option, optIndex) =>
                      h.div.class(
                        "answer-option",
                        optIndex === result.correctOptionIndex
                          ? "correct"
                          : optIndex === result.selectedOptionIndex && !result.isCorrect && "incorrect"
                      ).children(h.span.class("option-letter").children(LETTERS[optIndex] ?? ""), " ", h.span.class("option-text").children(option))
                    )
                  ),
                  result.explanation
                    ? h.div.class("explanation-box").children(h.p(h.strong("Explanation:"), " ", result.explanation))
                    : null
                )
              )
            ),
            h.div.class("quiz-actions quiz-actions-centered").children(
              h.a.class("primary-button").attr("href", "/quizzes/dashboard").children("Back to Dashboard")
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
