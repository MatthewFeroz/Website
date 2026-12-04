import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Navbar } from "../../components/Navbar.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { AppNavigation, storage } from "../../lib/browser.ts"
import { api, convexMutation, convexQuery } from "../../lib/convex.ts"
import quizCss from "../../styles/quiz.css?url"
import { QuizKeys, quizSession } from "./shared.ts"

const Resource = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  description: Schema.String,
  fileName: Schema.String,
  fileSize: Schema.String,
  quizTitle: Schema.String,
  isUnlocked: Schema.Boolean
})
type Resource = typeof Resource.Type

const M = UiSchema.TaggedEnum({
  LoadedResources: { resources: Schema.Array(Resource) },
  NotLoggedIn: {},
  FailedResources: {},
  ClickedDownload: { resourceId: Schema.String },
  ClearedLogin: {}
})

type RawResource = {
  _id: string
  title: string
  description: string
  fileName: string
  fileSize: string | number
  quizTitle: string
  isUnlocked: boolean
}

// Reads the stored login, then the resources it has unlocked.
const LoadResources = Command.make("LoadResources", {}, () =>
  Effect.gen(function*() {
    const userId = quizSession.userId()
    if (!userId) return M.NotLoggedIn()
    const resources = yield* convexQuery<Array<RawResource>>(api.resources.getAvailableResources, { userId })
    return M.LoadedResources({
      resources: resources.map((r) => ({
        id: r._id,
        title: String(r.title),
        description: String(r.description),
        fileName: String(r.fileName),
        fileSize: String(r.fileSize),
        quizTitle: String(r.quizTitle),
        isUnlocked: !!r.isUnlocked
      }))
    })
  }).pipe(
    Effect.catch((error) => Effect.logError("Error loading resources:", error).pipe(Effect.as(M.FailedResources())))
  ))

// As before: tell the user, drop the stored login, and go back to the hub.
const SignOutAfterError = Command.make("SignOutAfterError", {}, () =>
  Effect.sync(() => {
    window.alert("Error loading resources. Please try logging in again.")
    storage.remove(QuizKeys.userId)
  }).pipe(Effect.as(M.ClearedLogin())))

// Gets a signed URL, records the download, then clicks a temporary link.
const DownloadResource = Command.make("DownloadResource", { args: { resourceId: Schema.String } }, ({ resourceId }) =>
  Effect.gen(function*() {
    const userId = quizSession.userId()
    const result = yield* convexQuery<{ success: boolean; downloadUrl?: string; fileName?: string; error?: string }>(
      api.resources.getResourceDownloadUrl,
      { userId, resourceId }
    )
    if (!result.success) {
      window.alert(result.error || "Unable to download resource")
      return
    }
    yield* convexMutation(api.resources.recordDownload, { userId, resourceId })
    const link = document.createElement("a")
    link.href = result.downloadUrl ?? ""
    link.download = result.fileName ?? ""
    link.target = "_blank"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }).pipe(
    Effect.catch((error) =>
      Effect.logError("Error downloading resource:", error).pipe(
        Effect.andThen(Effect.sync(() => window.alert("Error downloading resource. Please try again.")))
      )
    )
  ))

export const QuizResources = Html.component({
  name: "QuizResources",
  model: Schema.Struct({
    phase: Schema.Literals(["loading", "loaded"]),
    resources: Schema.Array(Resource)
  }),
  message: M
}).make({
  init: ($) => $.set({ phase: "loading", resources: [] }).run(LoadResources.make()),
  update: {
    LoadedResources: ($, { resources }) => $.evolve({ phase: "loaded", resources }),
    NotLoggedIn: ($) => $.run(AppNavigation.Quizzes.push().pipe(Command.asNoop)),
    FailedResources: ($) => $.run(SignOutAfterError.make()),
    ClearedLogin: ($) => $.run(AppNavigation.Quizzes.push().pipe(Command.asNoop)),
    ClickedDownload: ($, { resourceId }) => $.run(DownloadResource.make({ resourceId }).pipe(Command.asNoop))
  },
  head: () => [
    Head.title("Resources | Quiz Platform | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Download resources you've unlocked by completing quizzes" }),
    HtmlHead.link({ rel: "stylesheet", href: quizCss })
  ],
  view: (h, model) => {
    const hidden = (show: boolean) => show ? undefined : ""
    const unlocked = model.resources.filter((r) => r.isUnlocked)
    const locked = model.resources.filter((r) => !r.isUnlocked)
    const card = (resource: Resource) =>
      h.div.key(resource.id).class("resource-card", !resource.isUnlocked && "locked").children(
        h.div.class("resource-info").children(
          h.h3(resource.title),
          h.p(resource.description),
          h.div.class("resource-meta").children(h.span(resource.fileName), h.span(resource.fileSize))
        ),
        h.div.class("resource-action").children(
          resource.isUnlocked
            ? h.button.class("download-button").attr("data-resource-id", resource.id)
              .on("click", M.ClickedDownload({ resourceId: resource.id }))
              .children(h.span("📥"), " Download")
            : h.div.class("locked-badge").children(h.span("🔒"), ` Pass "${resource.quizTitle}" to unlock`)
        )
      )
    return h.div.class("page").children(
      Navbar(h, { props: { pinned: true, desktop: [
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Link", label: "Dashboard", href: "/quizzes/dashboard" },
              { _tag: "Link", label: "Resources", href: "/quizzes/resources", active: true },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" },
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" }
            ] } }),
      h.main(
        h.section.id("loading-section").class("loading-section").attr("hidden", hidden(model.phase === "loading")).children(h.div.class("loading-spinner"), h.p("Loading resources...")),
        h.section.id("resources-section").class("resources-section").attr("hidden", hidden(model.phase === "loaded")).children(
          h.div.class("resources-inner").children(
            h.div.class("resources-header").children(
              h.h1("Your Resources"),
              h.p(
                "Download resources you've unlocked by passing quizzes. Complete more quizzes to unlock additional materials."
              )
            ),
            h.div.class("stats-grid").attr("style", "margin-bottom: 2rem;").children(
              h.div.class("stat-card").children(
                h.div.class("stat-value highlight").id("stat-unlocked").children(String(unlocked.length)),
                h.div.class("stat-label").children("Unlocked")
              ),
              h.div.class("stat-card").children(
                h.div.class("stat-value").id("stat-locked").children(String(locked.length)),
                h.div.class("stat-label").children("Locked")
              )
            ),
            h.div.id("unlocked-section").attr("hidden", hidden(unlocked.length > 0)).children(
              h.h2.attr("style", "font-size: 1.25rem; margin-bottom: 1rem;").children("Available for Download"),
              h.div.class("resource-grid").id("unlocked-resources").children(...unlocked.map(card))
            ),
            h.div.id("locked-section").attrs({ style: "margin-top: 2rem;", hidden: hidden(locked.length > 0) }).children(
              h.h2.attr("style", "font-size: 1.25rem; margin-bottom: 1rem; color: #9aa0aa;").children("Locked Resources"),
              h.div.class("resource-grid").id("locked-resources").children(...locked.map(card))
            ),
            h.div.id("no-resources").attrs({ hidden: hidden(model.phase === "loaded" && model.resources.length === 0), style: "text-align: center; padding: 3rem;" }).children(
              h.p.attr("style", "color: #9aa0aa; font-size: 1.1rem;").children("No resources available yet. Check back later!"),
              h.a.class("primary-button").attrs({ href: "/quizzes/dashboard", style: "margin-top: 1rem;" }).children("Go to Dashboard")
            )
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
