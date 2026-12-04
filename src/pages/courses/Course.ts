import { Effect, Queue, Schema, Stream } from "effect"
import { Command, type Component, Head, Mount, Subscription, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { fontAwesome } from "../../components/head.ts"
import { Navbar } from "../../components/Navbar.ts"
import { Nav } from "../../components/navLinks.ts"
import { authChanges, convexToken, getClerk, syncUser } from "../../lib/clerk.ts"
import { api, convexMutation, convexQuery } from "../../lib/convex.ts"
import pageCss from "../../styles/pages/course.css?url"
import { liveSearch } from "../../lib/search.ts"

const Lesson = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  description: Schema.String,
  durationSeconds: Schema.Number,
  completed: Schema.Boolean,
  lastPositionSeconds: Schema.Number
})
type Lesson = typeof Lesson.Type

interface CourseResponse {
  readonly title: string
  readonly percentComplete: number
  readonly hasAccess: boolean
  readonly lessons: ReadonlyArray<{
    readonly _id: string
    readonly title: string
    readonly description?: string | null
    readonly durationSeconds: number
    readonly completed?: boolean
    readonly lastPositionSeconds?: number
  }>
}

const CourseMessage = UiSchema.TaggedEnum({
  ReceivedSlug: { slug: Schema.String },
  SignedOut: {},
  NotFound: {},
  Failed: {},
  LoadedCourse: { title: Schema.String, percent: Schema.Number, hasAccess: Schema.Boolean, lessons: Schema.Array(Lesson) },
  ClickedSignIn: {},
  ClickedLesson: { index: Schema.Number },
  LoadedVideo: { lessonId: Schema.String, videoUrl: Schema.String, posterUrl: Schema.String },
  FailedVideo: { lessonId: Schema.String },
  Progressed: { time: Schema.Number, duration: Schema.Number, now: Schema.Number },
  Ended: {},
  ChangedAuth: { signedIn: Schema.Boolean },
  Done: {}
})

const withToken = <A, E>(f: (token: string | null) => Effect.Effect<A, E>) =>
  convexToken.pipe(Effect.orElseSucceed(() => null), Effect.flatMap(f))

const LoadCourse = Command.make("LoadCourse", { args: { slug: Schema.String }, mode: "switch" }, ({ slug }) =>
  Effect.gen(function*() {
    const clerk = yield* getClerk
    if (!clerk.user) return CourseMessage.SignedOut()
    // Make sure the Convex user row exists first, as the old page did by
    // awaiting the auth controls; a first visit fails getCourse otherwise.
    yield* syncUser.pipe(Effect.catch((error) => Effect.logError("syncUser failed", error)))
    const course = yield* withToken((token) => convexQuery<CourseResponse | null>(api.courses.getCourse, { slug }, token))
    if (!course) return CourseMessage.NotFound()
    return CourseMessage.LoadedCourse({
      title: course.title,
      percent: course.percentComplete,
      hasAccess: course.hasAccess,
      lessons: course.lessons.map((l) => ({
        id: l._id,
        title: l.title,
        description: l.description ?? "",
        durationSeconds: l.durationSeconds,
        completed: !!l.completed,
        lastPositionSeconds: l.lastPositionSeconds ?? 0
      }))
    })
  }).pipe(Effect.catch((error) => Effect.logError(error).pipe(Effect.as(CourseMessage.Failed())))))

const LoadLessonVideo = Command.make("LoadLessonVideo", { args: { lessonId: Schema.String } }, ({ lessonId }) =>
  withToken((token) =>
    convexQuery<{ videoUrl?: string; posterUrl?: string } | null>(api.courses.getLessonVideoUrl, { lessonId }, token)
  ).pipe(
    Effect.map((data) =>
      data?.videoUrl
        ? CourseMessage.LoadedVideo({ lessonId, videoUrl: data.videoUrl, posterUrl: data.posterUrl ?? "" })
        : CourseMessage.FailedVideo({ lessonId })
    ),
    Effect.catch((error) => Effect.logError(error).pipe(Effect.as(CourseMessage.FailedVideo({ lessonId }))))
  ))

const SaveLessonPosition = Command.make(
  "SaveLessonPosition",
  { args: { lessonId: Schema.String, positionSeconds: Schema.Number } },
  (args) => withToken((token) => convexMutation(api.courses.setLessonPosition, args, token)).pipe(Effect.ignore)
)

const MarkLessonComplete = Command.make("MarkLessonComplete", { args: { lessonId: Schema.String } }, (args) =>
  withToken((token) => convexMutation(api.courses.markLessonComplete, args, token)).pipe(
    Effect.tapError((error) => Effect.logError(error)),
    Effect.ignore
  ))

const OpenSignIn = Command.make("OpenSignIn", {}, () =>
  getClerk.pipe(Effect.tap((clerk) => Effect.sync(() => clerk.openSignIn({}))), Effect.ignore))

const ReloadPage = Command.make("ReloadPage", {}, () => Effect.sync(() => window.location.reload()))

type PlayerEvent =
  | { readonly _tag: "progress"; readonly time: number; readonly duration: number; readonly now: number }
  | { readonly _tag: "ended" }

// The lesson player. It loads `src` (resuming where the viewer left off)
// when `src` changes, and reports progress and the end of a lesson. Only
// `src` triggers a reload: the other args change as progress is saved.
const CoursePlayer = Mount.makeStream(
  "CoursePlayer",
  { args: { src: Schema.String, poster: Schema.String, resumeAt: Schema.Number, duration: Schema.Number } },
  (video: HTMLVideoElement, initial, changes) =>
    Stream.callback<PlayerEvent>(Effect.fnUntraced(function*(queue) {
      let loadedSrc: string | null = null
      const load = (args: typeof initial) =>
        Effect.sync(() => {
          if (args.src === loadedSrc) return
          loadedSrc = args.src
          video.removeAttribute("src")
          video.load()
          if (!args.src) return
          if (args.poster) video.poster = args.poster
          video.src = args.src
          video.load()
          if (args.resumeAt > 5 && args.resumeAt < args.duration - 5) {
            video.addEventListener("loadedmetadata", () => {
              try {
                video.currentTime = args.resumeAt
              } catch {
                // Seeking can fail before the media is seekable.
              }
            }, { once: true })
          }
          video.play().catch(() => {})
        })
      const onTime = () =>
        Queue.offerUnsafe(queue, { _tag: "progress", time: video.currentTime, duration: video.duration || 0, now: Date.now() })
      const onEnded = () => Queue.offerUnsafe(queue, { _tag: "ended" })
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          video.addEventListener("timeupdate", onTime)
          video.addEventListener("ended", onEnded)
        }),
        () =>
          Effect.sync(() => {
            video.removeEventListener("timeupdate", onTime)
            video.removeEventListener("ended", onEnded)
          })
      )
      yield* load(initial)
      yield* Stream.runForEach(changes, load).pipe(Effect.forkScoped)
    }))
)

const links = [Nav.link("All Courses", "/courses"), Nav.link("Account", "/account")]

const Model = Schema.Struct({
  phase: Schema.Literals(["loading", "signedOut", "notFound", "failed", "locked", "empty", "ready"]),
  title: Schema.String,
  percent: Schema.Number,
  lessons: Schema.Array(Lesson),
  current: Schema.Number,
  videoUrl: Schema.String,
  posterUrl: Schema.String,
  videoFailed: Schema.Boolean,
  lastSavedAt: Schema.Number,
  // The slug the shown course was loaded for; null until the URL is read.
  slug: Schema.NullOr(Schema.String)
})
type Model = typeof Model.Type
// The update context the helpers below take and return.
type Step = Component.Step<Model, typeof CourseMessage.Type, never, never>

const percentDone = (lessons: ReadonlyArray<Lesson>) =>
  lessons.length ? Math.round(lessons.filter((l) => l.completed).length / lessons.length * 100) : 0

export const Course = Html.component({
  name: "Course",
  props: Schema.Struct({ slug: Schema.String }),
  model: Model,
  message: CourseMessage
}).make({
  init: ($) =>
    $.set({
      phase: "loading",
      title: "",
      percent: 0,
      lessons: [],
      current: -1,
      videoUrl: "",
      posterUrl: "",
      videoFailed: false,
      lastSavedAt: 0,
      slug: null
    }),
  update: (() => {
    const play = ($: Step, index: number): Step => {
      const lesson: Lesson | undefined = $.model.lessons[index]
      if (!lesson) return $
      return $.evolve({ current: index, videoUrl: "", videoFailed: false })
        .run(LoadLessonVideo.make({ lessonId: lesson.id }))
    }
    // Marks the current lesson done once, as the old page did at 95% or on end.
    const complete = ($: Step): Step => {
      const model: Model = $.model
      const lesson = model.lessons[model.current]
      if (!lesson || lesson.completed) return $
      return $.evolve({ lessons: model.lessons.map((l, i) => i === model.current ? { ...l, completed: true } : l) })
        .run(MarkLessonComplete.make({ lessonId: lesson.id }).pipe(Command.asNoop))
    }
    return {
      ReceivedSlug: ($, { slug }) =>
        slug === $.model.slug
          ? $
          : $.evolve({ slug, phase: "loading", title: "", percent: 0, lessons: [], current: -1, videoUrl: "", posterUrl: "" })
            .run(LoadCourse.make({ slug })),
      SignedOut: ($) => $.evolve({ phase: "signedOut" }),
      NotFound: ($) => $.evolve({ phase: "notFound" }),
      Failed: ($) => $.evolve({ phase: "failed" }),
      LoadedCourse: ($, { title, percent, hasAccess, lessons }) => {
        const next = $.evolve({ title, percent, lessons })
        if (!hasAccess) return next.evolve({ phase: "locked" })
        if (!lessons.length) return next.evolve({ phase: "empty" })
        // Start at the first unfinished lesson, else the first.
        return play(next.evolve({ phase: "ready" }), Math.max(0, lessons.findIndex((l) => !l.completed)))
      },
      ClickedSignIn: ($) => $.run(OpenSignIn.make().pipe(Command.asNoop)),
      ClickedLesson: ($, { index }) => play($, index),
      LoadedVideo: ($, { lessonId, videoUrl, posterUrl }) =>
        $.model.lessons[$.model.current]?.id === lessonId ? $.evolve({ videoUrl, posterUrl }) : $,
      FailedVideo: ($, { lessonId }) =>
        $.model.lessons[$.model.current]?.id === lessonId ? $.evolve({ videoFailed: true }) : $,
      Progressed: ($, { time, duration, now }) => {
        const lesson = $.model.lessons[$.model.current]
        if (!lesson) return $
        let next: Step = $
        if (now - $.model.lastSavedAt > 5000 && time > 0) {
          next = next.evolve({
            lastSavedAt: now,
            lessons: $.model.lessons.map((l, i) => i === $.model.current ? { ...l, lastPositionSeconds: time } : l)
          }).run(SaveLessonPosition.make({ lessonId: lesson.id, positionSeconds: time }).pipe(Command.asNoop))
        }
        if (duration && time / duration >= 0.95) next = complete(next)
        return next
      },
      Ended: ($) => {
        const next = complete($)
        return $.model.current + 1 < $.model.lessons.length ? play(next, $.model.current + 1) : next
      },
      // Signing out on a course page reloads it, like before.
      ChangedAuth: ($, { signedIn }) =>
        !signedIn && ($.model.phase === "ready" || $.model.phase === "locked" || $.model.phase === "empty")
          ? $.run(ReloadPage.make().pipe(Command.asNoop))
          : $,
      Done: ($) => $
    }
  })(),
  subscriptions: ({ model, props }) => [
    liveSearch(props.slug, (route) => CourseMessage.ReceivedSlug({ slug: route._tag === "Course" ? route.search.slug ?? "" : "" })),
    model.phase !== "loading" && model.phase !== "signedOut" &&
    Subscription.make(
      "courseAuth",
      authChanges.pipe(
        Stream.map((signedIn) => CourseMessage.ChangedAuth({ signedIn })),
        Stream.catch(() => Stream.empty)
      )
    )
  ],
  head: () => [
    Head.title("Course | Matt Feroz"),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h, model) => {
    const lesson = model.lessons[model.current]
    const showCourse = model.phase === "locked" || model.phase === "empty" || model.phase === "ready"
    const hidden = (show: boolean) => show ? undefined : ""
    return h.div.class("page").children(
      Navbar(h, { props: { desktop: links, mobile: links, authSignOutUrl: "/courses/course" } }),
      h.div.class("course-wrap").children(
        h.div.id("loading").class("center-note").attr("hidden", hidden(model.phase === "loading" || model.phase === "failed"))
          .children(model.phase === "failed" ? "Something went wrong." : "Loading…"),
        h.div.id("signin").class("center-note").attr("hidden", hidden(model.phase === "signedOut")).children(
          h.p("Sign in to view this course."),
          h.button.class("signin-cta").id("signin-btn").on("click", CourseMessage.ClickedSignIn()).children("Sign in")
        ),
        h.div.id("notfound").class("center-note").attr("hidden", hidden(model.phase === "notFound")).children(
          h.p("Course not found. ", h.a.attrs({ href: "/courses", style: "color:#f85f00;" }).children("Back to courses"))
        ),
        h.div.id("course").attr("hidden", hidden(showCourse)).children(
          h.div.class("course-title-row").children(
            h.h1.id("c-title").children(model.title),
            h.span.class("course-pct").children(
              h.span.id("c-pct").children(String(model.phase === "locked" ? model.percent : percentDone(model.lessons))),
              "% complete"
            )
          ),
          h.div.id("locked").class("locked-box").attr("hidden", hidden(model.phase === "locked")).children(
            h.p("You don't have access to this course yet."),
            h.a.attr("href", "/platform").children("Get access →")
          ),
          h.div.id("layout").class("course-layout").attr("hidden", hidden(model.phase === "ready" || model.phase === "empty")).children(
            h.div.class("player-col").children(
              h.video.id("player").attrs({ controls: "", playsinline: "", preload: "metadata" }).onMount(
                CoursePlayer({
                  src: model.videoUrl,
                  poster: model.posterUrl,
                  resumeAt: lesson?.lastPositionSeconds ?? 0,
                  duration: lesson?.durationSeconds ?? 0
                }).pipe(Mount.map((event) =>
                  event._tag === "ended"
                    ? CourseMessage.Ended()
                    : CourseMessage.Progressed({ time: event.time, duration: event.duration, now: event.now })
                ))
              ),
              h.h2.class("lesson-now-title").id("now-title").children(lesson?.title ?? ""),
              h.p.class("lesson-now-desc").id("now-desc")
                .children(model.videoFailed ? "Could not load this lesson." : lesson?.description ?? "")
            ),
            h.div.class("playlist").children(
              h.h3("Lessons"),
              h.div.id("pl").children(
                model.phase === "empty"
                  ? h.p.class("center-note").children("No lessons yet.")
                  : model.lessons.map((l, i) =>
                    h.div.key(l.id).class("pl-item", i === model.current && "active")
                      .on("click", CourseMessage.ClickedLesson({ index: i }))
                      .children(
                        h.div.class("pl-check", l.completed && "done").children(
                          l.completed ? h.i.class("fa-solid fa-check") : String(i + 1)
                        ),
                        h.div.class("pl-text").children(
                          h.div.class("t").children(l.title),
                          h.div.class("d").children(`${Math.round(l.durationSeconds / 60)} min`)
                        )
                      )
                  )
              )
            )
          )
        )
      )
    )
  }
})
