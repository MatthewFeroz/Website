import { Data, Effect, Queue, Stream } from "effect"
import { api, convexMutation } from "./convex.ts"
import { env } from "./env.ts"

// ClerkJS v5 from the instance's Frontend API, as the old auth.js loaded it:
// the UI components are bundled in, so no separate @clerk/ui bundle.

export interface ClerkUser {
  readonly id: string
}
export interface Clerk {
  readonly user: ClerkUser | null | undefined
  readonly session: { getToken(options: { template: string }): Promise<string | null> } | null | undefined
  load(): Promise<void>
  openSignIn(options?: object): void
  signOut(): Promise<void>
  mountUserButton(node: HTMLDivElement, options?: object): void
  unmountUserButton(node: HTMLDivElement): void
  addListener(listener: (resources: unknown) => void): () => void
}

export class ClerkLoadFailed extends Data.TaggedError("ClerkLoadFailed")<{ readonly message: string }> {}

let clerkPromise: Promise<Clerk> | undefined

const loadScript = (src: string, attrs: Record<string, string>) =>
  new Promise<void>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = src
    script.crossOrigin = "anonymous"
    script.type = "text/javascript"
    for (const [key, value] of Object.entries(attrs)) script.setAttribute(key, value)
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("Failed to load " + src))
    document.head.appendChild(script)
  })

const loadClerk = (): Promise<Clerk> =>
  (clerkPromise ??= (async () => {
    const { clerkFrontendApi, clerkPublishableKey } = env()
    await loadScript(`https://${clerkFrontendApi}/npm/@clerk/clerk-js@5/dist/clerk.browser.js`, {
      "data-clerk-publishable-key": clerkPublishableKey
    })
    const clerk = (window as unknown as { Clerk?: Clerk }).Clerk
    if (!clerk) throw new Error("ClerkJS global not found after script load")
    await clerk.load()
    return clerk
  })())

export const getClerk = Effect.tryPromise({
  try: loadClerk,
  catch: (error) => new ClerkLoadFailed({ message: error instanceof Error ? error.message : String(error) })
})

// A fresh "convex" JWT for the signed-in user, or null when signed out.
export const convexToken = Effect.gen(function*() {
  const clerk = yield* getClerk
  if (!clerk.session) return null
  const session = clerk.session
  return yield* Effect.tryPromise({
    try: () => session.getToken({ template: "convex" }),
    catch: (error) =>
      new ClerkLoadFailed({ message: "Clerk token request failed: " + (error instanceof Error ? error.message : String(error)) })
  })
})

export interface SyncedUser {
  readonly userId: string
  readonly email: string
  readonly role: string
  readonly hasCourseAccess: boolean
}

// Upserts the Convex user for the signed-in Clerk identity and links any
// entitlements held under their email. Null when signed out.
export const syncUser = Effect.gen(function*() {
  const clerk = yield* getClerk
  if (!clerk.user) return null
  const token = yield* convexToken
  return yield* convexMutation<SyncedUser | null>(api.identity.syncUser, {}, token)
})

// Emits whether someone is signed in now and after every auth change.
export const authChanges = Stream.callback<boolean, ClerkLoadFailed>(Effect.fnUntraced(function*(queue) {
  const clerk = yield* getClerk
  Queue.offerUnsafe(queue, !!clerk.user)
  yield* Effect.acquireRelease(
    Effect.sync(() => clerk.addListener(() => Queue.offerUnsafe(queue, !!clerk.user))),
    (remove) => Effect.sync(() => remove())
  )
}))
