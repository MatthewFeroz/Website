import { Effect, Schema, Stream } from "effect"
import { Command, Component, Mount, Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { authChanges, getClerk, syncUser } from "../lib/clerk.ts"

// The navbar's auth slot on the course pages: a "Sign in" button when signed
// out, Clerk's UserButton when signed in. Syncs the Convex user on sign-in.

const AuthControlsMessage = UiSchema.TaggedEnum({
  ChangedAuth: { signedIn: Schema.Boolean },
  ClickedSignIn: {},
  Done: {}
})

const OpenSignIn = Command.make("OpenSignIn", {}, () =>
  getClerk.pipe(Effect.tap((clerk) => Effect.sync(() => clerk.openSignIn({}))), Effect.ignore))

const SyncUser = Command.make("SyncUser", {}, () =>
  syncUser.pipe(Effect.tapError((error) => Effect.logError("syncUser failed", error)), Effect.ignore))

// Clerk draws its own UserButton into the element.
export const MountUserButton = Mount.make(
  "MountUserButton",
  { args: { afterSignOutUrl: Schema.String } },
  (node: HTMLDivElement, { afterSignOutUrl }) =>
    Effect.gen(function*() {
      const clerk = yield* getClerk
      yield* Effect.acquireRelease(
        Effect.sync(() => clerk.mountUserButton(node, { afterSignOutUrl })),
        () => Effect.sync(() => clerk.unmountUserButton(node))
      )
      return yield* Effect.never
    }).pipe(Effect.catch(() => Effect.succeed(Component.noop)))
)

export const AuthControls = Html.component({
  name: "AuthControls",
  props: Schema.Struct({ afterSignOutUrl: Schema.String }),
  model: Schema.Struct({ signedIn: Schema.NullOr(Schema.Boolean) }),
  message: AuthControlsMessage
}).make({
  init: () => ({ signedIn: null }),
  update: {
    ChangedAuth: ($, { signedIn }) => {
      const next = $.evolve({ signedIn })
      return signedIn ? next.run(SyncUser.make().pipe(Command.asNoop)) : next
    },
    ClickedSignIn: ($) => $.run(OpenSignIn.make().pipe(Command.asNoop)),
    Done: ($) => $
  },
  subscriptions: () => [
    Subscription.make(
      "auth",
      authChanges.pipe(
        Stream.map((signedIn) => AuthControlsMessage.ChangedAuth({ signedIn })),
        Stream.catch(() => Stream.empty)
      )
    )
  ],
  view: (h, { signedIn }) =>
    h.div.class("nav-auth-slot").id("nav-auth").children(
      signedIn === true &&
        h.div.key("user").onMount(MountUserButton({ afterSignOutUrl: h.props.afterSignOutUrl })),
      signedIn === false &&
        h.button.key("signin").class("auth-signin-btn").on("click", AuthControlsMessage.ClickedSignIn()).children("Sign in")
    )
})
