import { Effect, Schema, Stream } from "effect"
import { Command, Head, Subscription, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { MountUserButton } from "../components/AuthControls.ts"
import { FooterLinks as F, SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"
import { Navbar } from "../components/Navbar.ts"
import { bookCallCta, Nav } from "../components/navLinks.ts"
import { authChanges, getClerk, syncUser } from "../lib/clerk.ts"
import pageCss from "../styles/pages/account.css?url"

const AccountMessage = UiSchema.TaggedEnum({
  ChangedAuth: { signedIn: Schema.Boolean },
  FailedClerk: { message: Schema.String },
  SyncedUser: { email: Schema.String, hasCourseAccess: Schema.Boolean, isAdmin: Schema.Boolean },
  FailedSync: {},
  ClickedSignIn: {}
})

const SyncAccount = Command.make("SyncAccount", {}, () =>
  syncUser.pipe(
    Effect.map((info) =>
      info
        ? AccountMessage.SyncedUser({
          email: info.email || "(no email)",
          hasCourseAccess: info.hasCourseAccess,
          isAdmin: info.role === "admin"
        })
        : AccountMessage.FailedSync()
    ),
    Effect.catch((error) => Effect.logError(error).pipe(Effect.as(AccountMessage.FailedSync())))
  ))

const OpenSignIn = Command.make("OpenSignIn", {}, () =>
  getClerk.pipe(Effect.tap((clerk) => Effect.sync(() => clerk.openSignIn({}))), Effect.ignore))

const links = [Nav.events, Nav.coaching, Nav.learning, Nav.community, Nav.youtube, Nav.newsletter]

export const Account = Html.component({
  name: "Account",
  model: Schema.Struct({
    phase: Schema.Literals(["loading", "signedOut", "signedIn", "failed"]),
    failure: Schema.String,
    email: Schema.String,
    access: Schema.Literals(["pending", "yes", "no", "error"]),
    isAdmin: Schema.Boolean
  }),
  message: AccountMessage
}).make({
  init: () => ({ phase: "loading" as const, failure: "", email: "", access: "pending" as const, isAdmin: false }),
  update: {
    ChangedAuth: ($, { signedIn }) =>
      signedIn
        ? $.evolve({ phase: "signedIn" }).run(SyncAccount.make())
        : $.evolve({ phase: "signedOut" }),
    FailedClerk: ($, { message }) => $.evolve({ phase: "failed", failure: message }),
    SyncedUser: ($, { email, hasCourseAccess, isAdmin }) =>
      $.evolve({ email, access: hasCourseAccess ? "yes" : "no", isAdmin }),
    FailedSync: ($) => $.evolve({ access: "error" }),
    ClickedSignIn: ($) => $.run(OpenSignIn.make().pipe(Command.asNoop))
  },
  subscriptions: () => [
    Subscription.make(
      "accountAuth",
      authChanges.pipe(
        Stream.map((signedIn) => AccountMessage.ChangedAuth({ signedIn })),
        Stream.catch((error) => Stream.make(AccountMessage.FailedClerk({ message: error.message })))
      )
    )
  ],
  head: () => [
    Head.title("Account | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Sign in to access your courses." }),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h, model) => {
    const hidden = (show: boolean) => show ? undefined : ""
    return h.div.class("page").children(
      Navbar(h, { props: { desktop: links, mobile: links, cta: bookCallCta("site-cta") } }),
      h.section.class("account-section").children(
        h.div.class("account-card").children(
          h.div.id("account-loading").attr("hidden", hidden(model.phase === "loading" || model.phase === "failed")).children(
            h.h1("Account"),
            ...(model.phase === "failed"
              ? [
                h.p.class("account-status-no").children("Sign-in failed to load."),
                h.p.class("account-muted").attr("style", "font-size:.85rem;word-break:break-word;").children(model.failure),
                h.p.class("account-muted").children("Please reload. If it persists, let me know this message.")
              ]
              : [h.p.class("account-muted").children("Loading…")])
          ),
          h.div.id("account-signedout").attr("hidden", hidden(model.phase === "signedOut")).children(
            h.h1("Sign in"),
            h.p.class("account-muted account-row").children("Sign in with Google to access your courses."),
            h.button.id("signin-btn").attr("type", "button").on("click", AccountMessage.ClickedSignIn()).children("Sign in")
          ),
          h.div.id("account-signedin").attr("hidden", hidden(model.phase === "signedIn")).children(
            model.phase === "signedIn"
              ? h.div.id("user-button").key("user-button").onMount(MountUserButton({ afterSignOutUrl: "/account" }))
              : h.div.id("user-button"),
            h.h1("Your Account"),
            h.p.class("account-row").children("Signed in as ", h.strong.id("acct-email").children(model.email)),
            h.p.class("account-row").id("acct-access").children(
              ...(model.access === "yes"
                ? [h.span.class("account-status-ok").children("✓ You have course access.")]
                : model.access === "no"
                ? [
                  h.span.class("account-status-no").children("No course access yet."),
                  " ",
                  h.a.attrs({ href: "/platform", style: "color:#f85f00;" }).children("Get access →")
                ]
                : model.access === "error"
                ? ["Could not load account status."]
                : [])
            ),
            h.div.class("account-actions").children(
              h.a.id("acct-courses").class("btn-primary").attr("href", "/courses").children("Go to Courses"),
              " ",
              h.a.id("acct-admin").class("btn-ghost").attrs({ href: "/courses/admin", hidden: hidden(model.isAdmin) })
                .children("Admin · Manage courses")
            )
          )
        )
      ),
      SiteFooter(h, [F.sponsorship, F.youtube, F.instagram, F.newsletter, F.community, F.termsAndConditions, F.privacy])
    )
  }
})
