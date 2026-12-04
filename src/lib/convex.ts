import { ConvexHttpClient } from "convex/browser"
import { anyApi, type FunctionReference } from "convex/server"
import { Data, Effect } from "effect"
import { env } from "./env.ts"

// Untyped `module:function` references, as the old pages used. The generated
// typed API would pull the Convex sources into the site's stricter compiler
// settings, so callers type each result where they use it.
export const api = anyApi

export class ConvexCallFailed extends Data.TaggedError("ConvexCallFailed")<{
  readonly fn: string
  readonly message: string
}> {}


const nameOf = (fn: FunctionReference<any>): string =>
  (fn as any)[Symbol.for("functionName")] ?? String(fn)

// `token` is a Clerk "convex" JWT for signed-in calls; omit it for public ones.
const call = <A>(fn: FunctionReference<any>, token: string | null | undefined, run: (c: ConvexHttpClient) => Promise<A>) =>
  Effect.tryPromise({
    try: () => {
      // A client per call: auth is client state, and a shared client lets one
      // call's setAuth/clearAuth change another call still queued.
      const c = new ConvexHttpClient(env().convexUrl)
      if (token) c.setAuth(token)
      return run(c)
    },
    catch: (error) =>
      new ConvexCallFailed({ fn: nameOf(fn), message: error instanceof Error ? error.message : String(error) })
  })

type Args = Record<string, unknown>

export const convexQuery = <A = any>(fn: FunctionReference<any>, args: Args, token?: string | null) =>
  call<A>(fn, token, (c) => c.query(fn as FunctionReference<"query">, args))

export const convexMutation = <A = any>(fn: FunctionReference<any>, args: Args, token?: string | null) =>
  call<A>(fn, token, (c) => c.mutation(fn as FunctionReference<"mutation">, args))

export const convexAction = <A = any>(fn: FunctionReference<any>, args: Args, token?: string | null) =>
  call<A>(fn, token, (c) => c.action(fn as FunctionReference<"action">, args))
