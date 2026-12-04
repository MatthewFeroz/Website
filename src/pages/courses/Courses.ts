import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { fontAwesome } from "../../components/head.ts"
import { Navbar } from "../../components/Navbar.ts"
import { Nav } from "../../components/navLinks.ts"
import { convexToken, syncUser } from "../../lib/clerk.ts"
import { api, convexQuery } from "../../lib/convex.ts"
import { AppRoute } from "../../routes.ts"
import pageCss from "../../styles/pages/courses.css?url"

const CourseSummary = Schema.Struct({
  slug: Schema.String,
  title: Schema.String,
  description: Schema.optional(Schema.NullOr(Schema.String)),
  thumbnailUrl: Schema.optional(Schema.NullOr(Schema.String)),
  lessonCount: Schema.Number,
  totalSeconds: Schema.Number
})
type CourseSummary = typeof CourseSummary.Type

const CoursesMessage = UiSchema.TaggedEnum({
  LoadedCourses: { signedIn: Schema.Boolean, hasAccess: Schema.Boolean, courses: Schema.Array(CourseSummary) },
  FailedCourses: { text: Schema.String }
})

const LoadCourses = Command.make("LoadCourses", {}, () =>
  Effect.gen(function*() {
    // The old page synced the Convex user (via its auth controls) before
    // asking for courses, so access granted by email shows on a first visit.
    yield* syncUser.pipe(Effect.catch((error) => Effect.logError("syncUser failed", error)))
    // The old page treated a Clerk failure as "Something went wrong."
    const token = yield* convexToken.pipe(
      Effect.catch(() => Effect.fail(CoursesMessage.FailedCourses({ text: "Something went wrong." })))
    )
    const data = yield* convexQuery<{ signedIn: boolean; hasAccess: boolean; courses: Array<CourseSummary> }>(
      api.courses.getActiveCourses,
      {},
      token
    )
    return CoursesMessage.LoadedCourses({
      signedIn: data.signedIn,
      hasAccess: data.hasAccess,
      courses: data.courses.map((c) => ({
        slug: c.slug,
        title: c.title,
        description: c.description ?? null,
        thumbnailUrl: c.thumbnailUrl ?? null,
        lessonCount: c.lessonCount,
        totalSeconds: c.totalSeconds
      }))
    })
  }).pipe(
    Effect.catch((error) =>
      error._tag === "FailedCourses"
        ? Effect.succeed(error)
        : Effect.logError(error).pipe(Effect.as(CoursesMessage.FailedCourses({ text: "Could not load courses." })))
    )
  ))

const formatDuration = (seconds: number) => {
  const minutes = Math.round(seconds / 60)
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

const links = [Nav.events, Nav.coaching, Nav.courses, Nav.youtube, Nav.newsletter]

export const Courses = Html.component({
  name: "Courses",
  model: Schema.Struct({
    status: Schema.Literals(["loading", "loaded", "failed"]),
    errorText: Schema.String,
    showAccessBanner: Schema.Boolean,
    courses: Schema.Array(CourseSummary)
  }),
  message: CoursesMessage
}).make({
  init: ($) =>
    $.set({ status: "loading", errorText: "", showAccessBanner: false, courses: [] }).run(LoadCourses.make()),
  update: {
    LoadedCourses: ($, { signedIn, hasAccess, courses }) =>
      $.evolve({ status: "loaded", showAccessBanner: signedIn && !hasAccess, courses }),
    FailedCourses: ($, { text }) => $.evolve({ status: "failed", errorText: text })
  },
  head: () => [
    Head.title("Courses | Matt Feroz"),
    HtmlHead.meta({ name: "description", content: "Video courses to learn how AI really works." }),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h, model) =>
    h.div.class("page").children(
      Navbar(h, { props: { desktop: links, mobile: [...links, Nav.account], authSignOutUrl: "/courses" } }),
      h.div.class("courses-wrap").children(
        h.div.class("courses-head").children(
          h.h1("Courses"),
          h.p.class("center-note").attr("style", "padding:.5rem 0 0;").children("Learn how AI really works — at your own pace.")
        ),
        h.div.id("access-banner").class("access-banner").attr("hidden", model.showAccessBanner ? undefined : "").children(
          h.span("You're signed in but don't have course access yet."),
          " ",
          h.a.attr("href", "/platform").children("Get access →")
        ),
        h.div.id("grid").class("courses-grid").children(
          ...model.courses.map((course) =>
            h.a.key(course.slug).class("course-card")
              .attr("href", AppRoute.Course.href({ search: { slug: course.slug } }))
              .children(
                course.thumbnailUrl
                  ? h.div.class("course-thumb").style({ backgroundImage: `url(${JSON.stringify(course.thumbnailUrl)})` })
                  : h.div.class("course-thumb").children(h.i.class("fa-solid fa-play")),
                h.div.class("course-body").children(
                  h.h3(course.title),
                  h.p(course.description ?? ""),
                  h.div.class("course-meta").children(
                    h.span(h.i.class("fa-regular fa-rectangle-list"), ` ${course.lessonCount} lessons`),
                    h.span(h.i.class("fa-regular fa-clock"), ` ${formatDuration(course.totalSeconds)}`)
                  )
                )
              )
          )
        ),
        h.div.id("empty").class("center-note")
          .attr("hidden", model.status === "loaded" && model.courses.length === 0 ? undefined : "")
          .children("No courses published yet. Check back soon!"),
        h.div.id("loading").class("center-note")
          .attr("hidden", model.status === "loaded" ? "" : undefined)
          .children(model.status === "failed" ? model.errorText : "Loading courses…")
      )
    )
})
