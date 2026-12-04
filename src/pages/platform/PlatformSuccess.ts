import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { fontAwesome } from "../../components/head.ts"
import { CaptureEvent } from "../../lib/analytics.ts"
import { env } from "../../lib/env.ts"
import { liveSearch } from "../../lib/search.ts"
import pageCss from "../../styles/pages/platform-success.css?url"

const MAX_POLL_ATTEMPTS = 10
const DEFAULT_ERROR = "We couldn't retrieve your access code. Please check your email or contact support."

const PlatformSuccessMessage = UiSchema.TaggedEnum({
  ReceivedSession: { sessionId: Schema.NullOr(Schema.String) },
  FoundPurchase: { accessCode: Schema.String, email: Schema.NullOr(Schema.String) },
  PendingPurchase: {},
  FailedPurchase: { text: Schema.String },
  NetworkFailed: {},
  ClickedRetry: {},
  ClickedCopy: {},
  CopiedCode: { token: Schema.Number },
  ResetCopy: { token: Schema.Number }
})
const M = PlatformSuccessMessage

// One lookup against Convex. `wait` delays it by the old 2s poll interval.
const FetchPurchase = Command.make(
  "FetchPurchase",
  // "switch": a newer lookup (another session, a retry) cuts the older one,
  // so a late response can't show the wrong code.
  { args: { sessionId: Schema.String, wait: Schema.Boolean }, mode: "switch" },
  ({ sessionId, wait }) =>
    Effect.gen(function*() {
      if (wait) yield* Effect.sleep("2 seconds")
      const result = yield* Effect.tryPromise(async () => {
        const response = await fetch(
          `${env().convexSiteUrl}/get-purchase?session_id=${encodeURIComponent(sessionId)}`
        )
        const data = await response.json() as { accessCode?: string; email?: string; pending?: boolean; error?: string }
        return { ok: response.ok, data }
      })
      if (result.ok && result.data.accessCode) {
        return M.FoundPurchase({ accessCode: result.data.accessCode, email: result.data.email || null })
      }
      if (result.data.pending) return M.PendingPurchase()
      return M.FailedPurchase({ text: result.data.error || DEFAULT_ERROR })
    }).pipe(
      Effect.catch((error) => Effect.logError("Error fetching purchase:", error).pipe(Effect.as(M.NetworkFailed())))
    )
)

const CopyCode = Command.make(
  "CopyCode",
  { args: { code: Schema.String, token: Schema.Number } },
  ({ code, token }) =>
    Effect.tryPromise(() => navigator.clipboard.writeText(code)).pipe(
      Effect.as(M.CopiedCode({ token })),
      Effect.catch((error) => Effect.logError("Failed to copy:", error).pipe(Effect.as(M.ResetCopy({ token: -1 }))))
    )
)

const ClearCopied = Command.make(
  "ClearCopied",
  { args: { token: Schema.Number } },
  ({ token }) => Effect.sleep("2 seconds").pipe(Effect.as(M.ResetCopy({ token })))
)

export const PlatformSuccess = Html.component({
  name: "PlatformSuccess",
  props: Schema.Struct({ sessionId: Schema.NullOr(Schema.String) }),
  model: Schema.Struct({
    sessionId: Schema.NullOr(Schema.String),
    state: Schema.Literals(["loading", "success", "error", "no-session"]),
    attempts: Schema.Number,
    accessCode: Schema.String,
    email: Schema.NullOr(Schema.String),
    errorText: Schema.String,
    copied: Schema.Boolean,
    copyToken: Schema.Number
  }),
  message: PlatformSuccessMessage
}).make({
  // Starts on the loading spinner like the old page; `liveSearch` then
  // decides between the lookup and the no-session message.
  init: () => ({
    sessionId: null,
    state: "loading" as const,
    attempts: 0,
    accessCode: "----",
    email: null,
    errorText: DEFAULT_ERROR,
    copied: false,
    copyToken: 0
  }),
  update: {
    ReceivedSession: ($, { sessionId }) =>
      sessionId === null
        ? $.evolve({ sessionId: null, state: "no-session" })
        : sessionId === $.model.sessionId
        ? $
        : $.evolve({ sessionId, state: "loading", attempts: 1 }).run(FetchPurchase.make({ sessionId, wait: false })),
    FoundPurchase: ($, { accessCode, email }) =>
      $.evolve({ state: "success", accessCode, email }).run(
        CaptureEvent.make({ event: "purchase_completed", properties: { session_id: $.model.sessionId } })
          .pipe(Command.asNoop)
      ),
    PendingPurchase: ($) =>
      $.model.sessionId && $.model.attempts < MAX_POLL_ATTEMPTS
        ? $.evolve({ attempts: (n) => n + 1 }).run(FetchPurchase.make({ sessionId: $.model.sessionId, wait: true }))
        : $.evolve({ state: "error", errorText: DEFAULT_ERROR }),
    FailedPurchase: ($, { text }) => $.evolve({ state: "error", errorText: text }),
    NetworkFailed: ($) =>
      $.model.sessionId && $.model.attempts < MAX_POLL_ATTEMPTS
        ? $.evolve({ attempts: (n) => n + 1 }).run(FetchPurchase.make({ sessionId: $.model.sessionId, wait: true }))
        : $.evolve({ state: "error", errorText: "Network error. Please check your connection and try again." }),
    // Like the old page, a retry keeps counting toward the same 10 attempts.
    ClickedRetry: ($) =>
      $.model.sessionId
        ? $.evolve({ state: "loading", attempts: (n) => n + 1 }).run(
          FetchPurchase.make({ sessionId: $.model.sessionId, wait: false })
        )
        : $,
    ClickedCopy: ($) => {
      const token = $.model.copyToken + 1
      return $.evolve({ copyToken: token }).run(CopyCode.make({ code: $.model.accessCode, token }))
    },
    CopiedCode: ($, { token }) =>
      token === $.model.copyToken ? $.evolve({ copied: true }).run(ClearCopied.make({ token })) : $,
    ResetCopy: ($, { token }) => token === $.model.copyToken ? $.evolve({ copied: false }) : $
  },
  subscriptions: ({ props }) => [
    liveSearch(props.sessionId, (route) =>
      M.ReceivedSession({ sessionId: route._tag === "PlatformSuccess" ? route.search.session_id ?? null : null }))
  ],
  head: () => [
    Head.title("Purchase Successful | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Thank you for your purchase! Access your quiz platform here." }),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h, model) => {
    const shown = (state: typeof model.state) => model.state !== state && "hidden"
    return h.div.class("page").children(
      Navbar(h, { props: { desktop: [
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Instagram", href: "https://www.instagram.com/alivecomp/", target: "_blank" },
              { _tag: "Link", label: "Contact", href: "/contact" }
            ], mobile: [
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Instagram", href: "https://www.instagram.com/alivecomp/", target: "_blank" },
              { _tag: "Link", label: "Contact", href: "/contact" }
            ], cta: { href: "https://form.typeform.com/to/VrRYF3dQ", full: "BOOK A FREE CALL", short: "BOOK", mobile: "BOOK A FREE CALL", target: "_blank", rel: "noopener", typeform: { id: "VrRYF3dQ", medium: "site-cta" }, mobileTypeform: { id: "VrRYF3dQ", medium: "site-cta-mobile" } }, glyphs: false } }),
      h.main(
        h.section.class("hero").attr("style", "min-height: 60vh; display: flex; align-items: center;").children(
          h.div.class("hero-inner").attr("style", "width: 100%;").children(
            h.div.class("hero-content").attr("style", "flex: 1 1 100%; text-align: center;").children(
              h.div.id("loading-state").class("loading-container", shown("loading")).children(
                h.div.class("loading-spinner"),
                h.p.class("loading-text").children("Processing your purchase...")
              ),
              h.div.id("success-state").class(shown("success")).children(
                h.div.attr("style", "margin-bottom: 2rem;").children(h.i.class("fas fa-check-circle").attr("style", "font-size: 5rem; color: #22c55e;")),
                h.h1("Thank You for Your Purchase!"),
                h.p("Your payment was successful. Here's your access code:"),
                h.div.class("access-code-container").children(
                  h.p.class("access-code-label").children("Your Access Code"),
                  h.p.class("access-code").id("access-code").children(model.accessCode),
                  h.button.class("copy-button", model.copied && "copied").id("copy-button").on("click", M.ClickedCopy())
                    .children(h.i.class("fas fa-copy"), " ", h.span.id("copy-text").children(model.copied ? "Copied!" : "Copy Code")),
                  h.p.class("email-confirmation").id("email-confirmation").children(
                    ...(model.email ? ["A confirmation email has been sent to ", h.strong(model.email)] : [])
                  )
                ),
                h.div.class("button-row").attr("style", "justify-content: center; margin-top: 2rem;").children(h.a.class("primary-button").attr("href", "/quizzes").children("ACCESS THE PLATFORM"))
              ),
              h.div.id("error-state").class(shown("error")).children(
                h.div.class("error-container").children(
                  h.i.class("fas fa-exclamation-circle error-icon"),
                  h.h2.class("error-title").children("Something Went Wrong"),
                  h.p.class("error-message").id("error-message").children(model.errorText),
                  h.button.class("retry-button").on("click", M.ClickedRetry()).children(h.i.class("fas fa-redo"), " Try Again")
                )
              ),
              h.div.id("no-session-state").class(shown("no-session")).children(
                h.div.attr("style", "margin-bottom: 2rem;").children(h.i.class("fas fa-info-circle").attr("style", "font-size: 5rem; color: #f85f00;")),
                h.h1("Access Code Required"),
                h.p("If you've completed a purchase, please check your email for your access code."),
                h.div.class("button-row").attr("style", "justify-content: center; margin-top: 2rem;").children(
                  h.a.class("primary-button").attr("href", "/platform").children("PURCHASE ACCESS"),
                  " ",
                  h.a.class("secondary-button").attrs({ href: "/quizzes", style: "margin-left: 1rem;" }).children("I HAVE A CODE")
                )
              )
            )
          )
        ),
        h.section.class("help").attr("style", "text-align: center; padding: 3rem 1.5rem;").children(
          h.div.class("help-inner").children(
            h.div.class("help-header").children(h.h1("What's Next?")),
            h.div.class("what-cards").attr("style", "max-width: 900px; margin: 0 auto;").children(
              h.article.class("what-card").children(
                h.div.class("what-image-wrapper").children(h.i.class("fas fa-envelope").attr("style", "font-size: 3rem; color: var(--brand);")),
                h.h3("Check Your Email"),
                h.p("You'll receive a confirmation email with your receipt and access code.")
              ),
              h.article.class("what-card").children(
                h.div.class("what-image-wrapper").children(h.i.class("fas fa-sign-in-alt").attr("style", "font-size: 3rem; color: var(--brand);")),
                h.h3("Log In"),
                h.p("Use the button above or the link in your email to access the platform.")
              ),
              h.article.class("what-card").children(
                h.div.class("what-image-wrapper").children(h.i.class("fas fa-rocket").attr("style", "font-size: 3rem; color: var(--brand);")),
                h.h3("Start Learning"),
                h.p("Begin practicing with our curated questions and track your progress.")
              )
            )
          )
        ),
        h.section.class("faq").attr("style", "text-align: center;").children(
          h.div.class("faq-inner").children(
            h.div.class("faq-header").children(
              h.h1("Need Help?"),
              h.p.attr("style", "color: #cbd5e1; margin-bottom: 1.5rem;").children("If you have any questions or issues accessing your purchase, feel free to reach out.")
            ),
            h.div.class("button-row").attr("style", "justify-content: center;").children(h.a.class("secondary-button").attr("href", "/contact").children("CONTACT SUPPORT"))
          )
        )
      ),
      SiteFooter(h, [
              { label: "Sponsorship", href: "/sponsorship" },
              { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { label: "Instagram", href: "https://www.instagram.com/alivecomp/", target: "_blank" },
              { label: "Contact", href: "/contact" },
              { label: "Terms & Conditions", href: "/terms" },
              { label: "Privacy Policy", href: "/privacy" }
            ])
    )
  }
})
