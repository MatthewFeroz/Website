import { Effect, Schema } from "effect"
import { Command, Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { storage } from "../../lib/browser.ts"
import { api, convexMutation } from "../../lib/convex.ts"

// The quiz platform keeps its login and guest diagnostic in localStorage,
// under the same keys as the old pages, so existing sessions carry over.
export const QuizKeys = {
  userId: "quiz_user_id",
  userEmail: "quiz_user_email",
  guestId: "diagnostic_guest_id",
  results: "diagnostic_results",
  completed: "diagnostic_completed",
  quizId: "diagnostic_quiz_id"
} as const

export const quizSession = {
  userId: () => storage.get(QuizKeys.userId),
  email: () => storage.get(QuizKeys.userEmail),
  save: (userId: string, email: string) => {
    storage.set(QuizKeys.userId, userId)
    storage.set(QuizKeys.userEmail, email)
  },
  clear: () => {
    storage.remove(QuizKeys.userId)
    storage.remove(QuizKeys.userEmail)
  },
  clearGuestDiagnostic: () => {
    storage.remove(QuizKeys.completed)
    storage.remove(QuizKeys.results)
    storage.remove(QuizKeys.quizId)
  }
}

export const formatCategoryName = (category: string) =>
  category.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")

// "abcd1234" → "ABCD-1234", as the old input handler formatted codes.
export const formatAccessCode = (raw: string) => {
  let value = raw.toUpperCase().replace(/[^A-Z0-9]/g, "")
  if (value.length > 4) value = value.slice(0, 4) + "-" + value.slice(4)
  if (value.length > 9) value = value.slice(0, 9) + "-" + value.slice(9)
  return value.slice(0, 14)
}

// ---- access-code modal (quiz hub and diagnostic results)

export const AccessCodeModalEvents = UiSchema.TaggedEnum({
  LoggedIn: { userId: Schema.String, email: Schema.String },
  Closed: {}
})

const ModalMessage = UiSchema.TaggedEnum({
  ChangedCode: { value: Schema.String },
  Submitted: {},
  ValidatedCode: { userId: Schema.String, email: Schema.String },
  Rejected: { error: Schema.String },
  ClickedClose: {},
  PressedEscape: {}
})

// Rewrites the field as you type. The controlled value alone can't: when
// the formatted code doesn't change (a 15th character, a stray symbol), the
// renderer has nothing new to write and the raw text would stay visible.
const FormatAsTyped = Mount.make("FormatAccessCodeAsTyped", {}, (node: HTMLInputElement) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      const format = () => {
        const next = formatAccessCode(node.value)
        if (node.value !== next) node.value = next
      }
      node.addEventListener("input", format)
      return format
    }),
    (format) => Effect.sync(() => node.removeEventListener("input", format))
  ).pipe(Effect.as(Component.noop)))

// Locks page scroll and focuses the code input while the modal is open.
const WhileOpen = Mount.make("AccessCodeModalOpen", {}, (node: HTMLElement) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      document.body.style.overflow = "hidden"
      node.querySelector<HTMLInputElement>("#access-code")?.focus()
    }),
    () => Effect.sync(() => { document.body.style.overflow = "" })
  ).pipe(Effect.as(Component.noop)))

/**
 * Validates an access code, saves the session, and moves a guest
 * diagnostic onto the account. `strictMigration` is the diagnostic results
 * page's behavior: a failed move fails the login, and local results are
 * cleared either way. The quiz hub only warns, and clears local results
 * after a successful move.
 */
const ValidateCode = Command.make(
  "ValidateCode",
  { args: { code: Schema.String, strictMigration: Schema.Boolean } },
  ({ code, strictMigration }) =>
    Effect.gen(function*() {
      const result = yield* convexMutation<{ success: boolean; userId?: string; email?: string; error?: string }>(
        api.auth.validateAccessCode,
        { code }
      )
      if (!result.success || !result.userId) {
        return ModalMessage.Rejected({ error: result.error || "Invalid access code" })
      }
      quizSession.save(result.userId, result.email ?? "")
      const guestId = storage.get(QuizKeys.guestId)
      if (guestId) {
        const migrate = convexMutation(api.diagnostic.migrateGuestDiagnostic, { guestId, userId: result.userId })
        if (strictMigration) {
          yield* migrate
          storage.remove(QuizKeys.guestId)
        } else {
          yield* migrate.pipe(
            Effect.tap(() => Effect.sync(() => {
              storage.remove(QuizKeys.guestId)
              quizSession.clearGuestDiagnostic()
            })),
            Effect.catch((error) => Effect.logWarning("Could not migrate guest diagnostic:", error))
          )
        }
      }
      if (strictMigration) quizSession.clearGuestDiagnostic()
      return ModalMessage.ValidatedCode({ userId: result.userId, email: result.email ?? "" })
    }).pipe(
      Effect.catch((error) =>
        Effect.logError("Login error:", error).pipe(
          Effect.as(ModalMessage.Rejected({ error: "Connection error. Please try again." }))
        )
      )
    )
)

export const AccessCodeModal = Html.component({
  name: "AccessCodeModal",
  props: Schema.Struct({
    open: Schema.Boolean,
    intro: Schema.String,
    submitLabel: Schema.String,
    loadingLabel: Schema.String,
    strictMigration: Schema.Boolean
  }),
  model: Schema.Struct({ code: Schema.String, error: Schema.NullOr(Schema.String), loading: Schema.Boolean }),
  message: ModalMessage,
  events: AccessCodeModalEvents
}).make({
  init: () => ({ code: "", error: null, loading: false }),
  update: {
    ChangedCode: ($, { value }) => $.evolve({ code: formatAccessCode(value) }),
    Submitted: ($) => {
      const code = $.model.code.trim()
      if (!code) return $.evolve({ error: "Please enter your access code" })
      if ($.model.loading) return $
      return $.evolve({ loading: true, error: null })
        .run(ValidateCode.make({ code, strictMigration: $.props.strictMigration }))
    },
    // Stays in the loading state; the page navigates away.
    ValidatedCode: ($, { userId, email }) => $.emit(AccessCodeModalEvents.LoggedIn({ userId, email })),
    Rejected: ($, { error }) => $.evolve({ loading: false, error }),
    ClickedClose: ($) => $.set({ code: "", error: null, loading: false }).emit(AccessCodeModalEvents.Closed()),
    PressedEscape: ($) =>
      $.props.open ? $.set({ code: "", error: null, loading: false }).emit(AccessCodeModalEvents.Closed()) : $
  },
  subscriptions: ({ props }) => [
    props.open &&
    HtmlSubscription.onDocument("keydown", ({ key }) => key === "Escape" ? ModalMessage.PressedEscape() : undefined)
  ],
  view: (h, model) => {
    const content = [
      h.button.class("modal-close").id("modal-close").on("click", ModalMessage.ClickedClose()).children("×"),
      h.h2("Enter Your Access Code"),
      h.p(h.props.intro),
      h.form.id("login-form").class("login-form").on("submit", ModalMessage.Submitted()).children(
        h.div.class("form-group").children(
          h.input.id("access-code").class(model.error !== null && "input-error")
            .attrs({ type: "text", name: "access-code", placeholder: "XXXX-XXXX-XXXX", autocomplete: "off", spellcheck: "false", required: "" })
            .value(model.code)
            .on("input", ({ value }) => ModalMessage.ChangedCode({ value }))
            .onMount(FormatAsTyped()),
          h.p.id("error-message").class("error-message").attr("hidden", model.error === null ? "" : undefined)
            .children(model.error ?? "")
        ),
        h.button.class("primary-button login-button").id("login-button")
          .attrs({ type: "submit", style: "width: 100%;", disabled: model.loading ? "" : undefined })
          .children(
            h.span.class("button-text").attr("hidden", model.loading ? "" : undefined).children(h.props.submitLabel),
            " ",
            h.span.class("button-loading").attr("hidden", model.loading ? undefined : "")
              .children(h.span.class("spinner"), " ", h.props.loadingLabel)
          )
      ),
      h.div.class("login-footer").attr("style", "margin-top: 1.5rem;").children(
        h.p("Don't have an access code?"),
        h.a.class("text-link").attr("href", "/coaching").children("Join the Academy")
      )
    ]
    return h.div.id("access-modal").class("modal").attr("hidden", h.props.open ? undefined : "").children(
      h.div.class("modal-backdrop").on("click", ModalMessage.ClickedClose()),
      // Remounting on open runs WhileOpen (scroll lock + focus) each time.
      h.props.open
        ? h.div.key("modal-open").class("modal-content").onMount(WhileOpen()).children(...content)
        : h.div.key("modal-closed").class("modal-content").children(...content)
    )
  }
})
