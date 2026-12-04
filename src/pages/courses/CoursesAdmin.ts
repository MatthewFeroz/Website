import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Head, Subscription, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { MountUserButton } from "../../components/AuthControls.ts"
import { authChanges, convexToken, getClerk, syncUser } from "../../lib/clerk.ts"
import { api, convexMutation, convexQuery } from "../../lib/convex.ts"
import pageCss from "../../styles/pages/courses-admin.css?url"

const AdminCourse = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  slug: Schema.String,
  lessonCount: Schema.Number,
  isActive: Schema.Boolean
})
type AdminCourse = typeof AdminCourse.Type

const Status = Schema.Struct({ kind: Schema.Literals(["", "ok", "err"]), text: Schema.String })
const noStatus = { kind: "", text: "" } as const

const M = UiSchema.TaggedEnum({
  ChangedAuth: { signedIn: Schema.Boolean },
  FailedClerk: { message: Schema.String },
  CheckedAdmin: { isAdmin: Schema.Boolean, email: Schema.String },
  Failed: { message: Schema.String },
  ClickedSignIn: {},
  LoadedCourses: { courses: Schema.Array(AdminCourse) },
  ChangedCourseTitle: { value: Schema.String },
  ChangedCourseSlug: { value: Schema.String },
  ChangedCourseDesc: { value: Schema.String },
  ClickedCreateCourse: {},
  CreatedCourse: {},
  FailedCreateCourse: { message: Schema.String },
  ChangedLessonCourse: { value: Schema.String },
  ChangedLessonTitle: { value: Schema.String },
  ChangedLessonDesc: { value: Schema.String },
  ChoseFile: { file: Schema.NullOr(Schema.instanceOf(File)) },
  ClickedUpload: {},
  UploadProgress: { progress: Schema.Number, text: Schema.String },
  UploadedLesson: { seconds: Schema.Number },
  FailedUpload: { message: Schema.String },
  HideProgress: { token: Schema.Number }
})

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : typeof error === "object" && error && "message" in error ? String(error.message) : String(error)

// Signed in: make sure the Convex user row (and role) exists, then check admin.
const CheckAdmin = Command.make("CheckAdmin", {}, () =>
  syncUser.pipe(
    Effect.map((who) => M.CheckedAdmin({ isAdmin: who?.role === "admin", email: who?.email || "" })),
    Effect.catch((error) => Effect.logError(error).pipe(Effect.as(M.Failed({ message: errorText(error) }))))
  ))

const OpenSignIn = Command.make("OpenSignIn", {}, () =>
  getClerk.pipe(Effect.tap((clerk) => Effect.sync(() => clerk.openSignIn({}))), Effect.ignore))

const ReloadPage = Command.make("ReloadPage", {}, () => Effect.sync(() => window.location.reload()))

const LoadCourses = Command.make("LoadCourses", {}, () =>
  Effect.gen(function*() {
    const token = yield* convexToken
    const courses = yield* convexQuery<
      Array<{ _id: string; title: string; slug: string; lessonCount: number; isActive: boolean }>
    >(api.courses.adminListCourses, {}, token)
    return M.LoadedCourses({
      courses: courses.map((c) => ({ id: c._id, title: c.title, slug: c.slug, lessonCount: c.lessonCount, isActive: c.isActive }))
    })
  }).pipe(Effect.catch((error) => Effect.logError(error).pipe(Effect.as(M.Failed({ message: errorText(error) }))))))

const CreateCourse = Command.make(
  "CreateCourse",
  { args: { title: Schema.String, slug: Schema.String, description: Schema.String } },
  (args) =>
    convexToken.pipe(
      Effect.flatMap((token) => convexMutation(api.courses.adminCreateCourse, args, token)),
      Effect.as(M.CreatedCourse()),
      Effect.catch((error) => Effect.succeed(M.FailedCreateCourse({ message: errorText(error) })))
    )
)

// The chosen video stays out of the Model, which must stay encodable; the
// Model keeps only its name. One admin page exists at a time.
let chosenFile: File | null = null
const RememberFile = Command.make(
  "RememberFile",
  { args: { file: Schema.NullOr(Schema.instanceOf(File)) } },
  ({ file }) => Effect.sync(() => { chosenFile = file })
)

const canvasToBlob = async (canvas: HTMLCanvasElement | OffscreenCanvas | null): Promise<Blob | null> => {
  if (!canvas) return null
  if ("convertToBlob" in canvas) return await canvas.convertToBlob({ type: "image/jpeg", quality: 0.82 })
  return await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82))
}

// Uploads a Blob to Convex storage and returns its storage id.
const uploadToConvex = (blob: Blob, contentType: string, token: string | null) =>
  Effect.gen(function*() {
    const url = yield* convexMutation<string>(api.courses.generateUploadUrl, {}, token)
    return yield* Effect.tryPromise(async () => {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": contentType }, body: blob })
      if (!res.ok) throw new Error("Upload failed (" + res.status + ")")
      return (await res.json() as { storageId: string }).storageId
    })
  })

// Reads duration and a poster frame in the browser with Mediabunny, uploads
// both, then saves the lesson. Emits progress along the way, as before.
const UploadLesson = Command.make(
  "UploadLesson",
  { args: { courseId: Schema.String, title: Schema.String, description: Schema.String }, stream: true },
  ({ courseId, title, description }) =>
    Stream.callback<typeof M.Type>(Effect.fnUntraced(function*(queue) {
      const progress = (value: number, text: string) => Queue.offerUnsafe(queue, M.UploadProgress({ progress: value, text }))
      const file = chosenFile
      const work = Effect.gen(function*() {
        if (!file) return yield* Effect.fail(new Error("Choose a video file."))
        progress(0.1, "Reading video (duration + poster) with Mediabunny…")
        const { Input, ALL_FORMATS, BlobSource, CanvasSink } = yield* Effect.tryPromise(() => import("mediabunny"))
        const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) })
        const duration = yield* Effect.tryPromise(() => input.computeDuration())
        const posterBlob = yield* Effect.tryPromise(async () => {
          const track = await input.getPrimaryVideoTrack()
          if (!track) return null
          const sink = new CanvasSink(track, { width: 640 })
          const frame = await sink.getCanvas(Math.min(1, Math.max(0, duration / 2)))
          return await canvasToBlob(frame ? frame.canvas : null)
        }).pipe(
          Effect.catch((error) => Effect.logWarning("poster extraction failed, continuing:", error).pipe(Effect.as(null)))
        )

        progress(0.35, "Uploading video…")
        const token = yield* convexToken
        const videoFileId = yield* uploadToConvex(file, file.type || "video/mp4", token)

        let posterFileId: string | undefined
        if (posterBlob) {
          progress(0.8, "Uploading poster…")
          posterFileId = yield* uploadToConvex(posterBlob, "image/jpeg", token)
        }

        progress(0.92, "Saving lesson…")
        yield* convexMutation(api.courses.adminCreateLesson, {
          courseId,
          title,
          description: description || undefined,
          videoFileId,
          posterFileId,
          durationSeconds: duration
        }, token)
        return duration
      })
      const result = yield* work.pipe(
        Effect.match({
          onSuccess: (seconds) => M.UploadedLesson({ seconds }),
          onFailure: (error) => M.FailedUpload({ message: errorText(error) })
        }),
        Effect.tap((msg) => msg._tag === "FailedUpload" ? Effect.logError(msg.message) : Effect.void)
      )
      Queue.offerUnsafe(queue, result)
      Queue.endUnsafe(queue)
    }))
)

const HideProgressLater = Command.make("HideProgressLater", { args: { token: Schema.Number } }, ({ token }) =>
  Effect.sleep("1500 millis").pipe(Effect.as(M.HideProgress({ token }))))

const statusClass = (status: typeof Status.Type) => status.kind ? `admin-status ${status.kind}` : "admin-status"

export const CoursesAdmin = Html.component({
  name: "CoursesAdmin",
  model: Schema.Struct({
    phase: Schema.Literals(["loading", "gate", "notAdmin", "admin", "failed"]),
    signedIn: Schema.Boolean,
    failure: Schema.String,
    email: Schema.String,
    courses: Schema.NullOr(Schema.Array(AdminCourse)),
    courseTitle: Schema.String,
    courseSlug: Schema.String,
    courseDesc: Schema.String,
    creating: Schema.Boolean,
    courseStatus: Status,
    lessonCourse: Schema.String,
    lessonTitle: Schema.String,
    lessonDesc: Schema.String,
    fileName: Schema.NullOr(Schema.String),
    fileInputKey: Schema.Number,
    uploading: Schema.Boolean,
    progress: Schema.NullOr(Schema.Number),
    progressToken: Schema.Number,
    lessonStatus: Status
  }),
  message: M
}).make({
  init: () => ({
    phase: "loading" as const,
    signedIn: false,
    failure: "",
    email: "",
    courses: null,
    courseTitle: "",
    courseSlug: "",
    courseDesc: "",
    creating: false,
    courseStatus: noStatus,
    lessonCourse: "",
    lessonTitle: "",
    lessonDesc: "",
    fileName: null,
    fileInputKey: 0,
    uploading: false,
    progress: null,
    progressToken: 0,
    lessonStatus: noStatus
  }),
  update: {
    ChangedAuth: ($, { signedIn }) => {
      // Signing out once the page has loaded reloads it, like before.
      if (!signedIn && ($.model.phase === "admin" || $.model.phase === "notAdmin")) {
        return $.run(ReloadPage.make().pipe(Command.asNoop))
      }
      if (!signedIn) return $.evolve({ phase: "gate", signedIn: false })
      if ($.model.signedIn) return $
      return $.evolve({ phase: "loading", signedIn: true }).run(CheckAdmin.make())
    },
    FailedClerk: ($, { message }) => $.evolve({ phase: "failed", failure: message }),
    CheckedAdmin: ($, { isAdmin, email }) =>
      isAdmin ? $.evolve({ phase: "admin", email }).run(LoadCourses.make()) : $.evolve({ phase: "notAdmin", email }),
    Failed: ($, { message }) => $.evolve({ phase: "failed", failure: message }),
    ClickedSignIn: ($) => $.run(OpenSignIn.make().pipe(Command.asNoop)),
    LoadedCourses: ($, { courses }) =>
      $.evolve({
        courses,
        // The picker keeps its choice if that course still exists, else the first.
        lessonCourse: courses.some((c) => c.id === $.model.lessonCourse) ? $.model.lessonCourse : courses[0]?.id ?? ""
      }),
    ChangedCourseTitle: ($, { value }) => $.evolve({ courseTitle: value }),
    ChangedCourseSlug: ($, { value }) => $.evolve({ courseSlug: value }),
    ChangedCourseDesc: ($, { value }) => $.evolve({ courseDesc: value }),
    ClickedCreateCourse: ($) =>
      $.model.creating ? $ : $.evolve({ creating: true, courseStatus: { kind: "", text: "Creating…" } }).run(
        CreateCourse.make({ title: $.model.courseTitle, slug: $.model.courseSlug, description: $.model.courseDesc })
      ),
    CreatedCourse: ($) =>
      $.evolve({ creating: false, courseStatus: { kind: "ok", text: "Course created." }, courseTitle: "", courseSlug: "", courseDesc: "" })
        .run(LoadCourses.make()),
    FailedCreateCourse: ($, { message }) => $.evolve({ creating: false, courseStatus: { kind: "err", text: message } }),
    ChangedLessonCourse: ($, { value }) => $.evolve({ lessonCourse: value }),
    ChangedLessonTitle: ($, { value }) => $.evolve({ lessonTitle: value }),
    ChangedLessonDesc: ($, { value }) => $.evolve({ lessonDesc: value }),
    ChoseFile: ($, { file }) =>
      $.evolve({ fileName: file ? file.name : null }).run(RememberFile.make({ file }).pipe(Command.asNoop)),
    ClickedUpload: ($) => {
      if ($.model.uploading) return $
      if (!$.model.lessonCourse) return $.evolve({ lessonStatus: { kind: "err", text: "Pick a course." } })
      if (!$.model.fileName) return $.evolve({ lessonStatus: { kind: "err", text: "Choose a video file." } })
      return $.evolve({ uploading: true, lessonStatus: noStatus }).run(
        UploadLesson.make({ courseId: $.model.lessonCourse, title: $.model.lessonTitle, description: $.model.lessonDesc })
      )
    },
    UploadProgress: ($, { progress, text }) =>
      $.evolve({ progress, progressToken: (n) => n + 1, lessonStatus: { kind: "", text } }),
    UploadedLesson: ($, { seconds }) =>
      $.evolve({
        uploading: false,
        progress: 1,
        lessonStatus: { kind: "ok", text: "Lesson added (" + Math.round(seconds) + "s)." },
        lessonTitle: "",
        lessonDesc: "",
        fileName: null,
        // A new key clears the file input, as setting its value did.
        fileInputKey: (n) => n + 1
      })
        .run(RememberFile.make({ file: null }).pipe(Command.asNoop))
        .run(LoadCourses.make())
        .run(HideProgressLater.make({ token: $.model.progressToken })),
    FailedUpload: ($, { message }) =>
      $.evolve({ uploading: false, lessonStatus: { kind: "err", text: message } })
        .run(HideProgressLater.make({ token: $.model.progressToken })),
    HideProgress: ($, { token }) => token === $.model.progressToken ? $.evolve({ progress: null }) : $,
  },
  subscriptions: () => [
    Subscription.make(
      "adminAuth",
      authChanges.pipe(
        Stream.map((signedIn) => M.ChangedAuth({ signedIn })),
        Stream.catch((error) => Stream.make(M.FailedClerk({ message: error.message })))
      )
    )
  ],
  head: () => [
    Head.title("Course Admin | Matt Feroz"),
    HtmlHead.meta({ name: "robots", content: "noindex" }),
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h, model) => {
    const hidden = (show: boolean) => show ? undefined : ""
    const courses = model.courses
    return h.div.class("page").children(
      h.header.class("adminbar").children(
        h.a.attr("href", "/").children("MATT FEROZ"),
        model.signedIn
          ? h.div.id("userbtn").key("userbtn").onMount(MountUserButton({ afterSignOutUrl: "/courses/admin" }))
          : h.div.id("userbtn")
      ),
      h.div.class("admin-wrap").children(
        h.div.id("gate").attr("hidden", hidden(model.phase === "gate")).children(
          h.h1("Course Admin"),
          h.p.class("admin-muted").children("Sign in with an admin account to manage courses."),
          h.button.class("admin-btn").id("signin-btn").on("click", M.ClickedSignIn()).children("Sign in")
        ),
        h.div.id("notadmin").attr("hidden", hidden(model.phase === "notAdmin")).children(
          h.h1("Not authorized"),
          h.p.class("admin-muted").children("This account isn't an admin. Signed in as ", h.span.id("na-email").children(model.email), ".")
        ),
        h.div.id("loading").attr("hidden", hidden(model.phase === "loading" || model.phase === "failed")).children(
          model.phase === "failed"
            ? h.p.class("admin-status err").children(model.failure)
            : h.p.class("admin-muted").children("Loading…")
        ),
        h.div.id("admin").attr("hidden", hidden(model.phase === "admin")).children(
          h.h1("Course Admin"),
          h.p.class("admin-muted").children(
            "Create courses and upload video lessons. Videos are processed in your browser (poster + duration via Mediabunny) and stored in Convex."
          ),
          h.div.class("admin-card").children(
            h.h2("Create a course"),
            h.div.class("admin-field").children(
              h.label("Title"),
              h.input.id("c-title").attr("placeholder", "e.g. AI Foundations")
                .value(model.courseTitle).on("input", ({ value }) => M.ChangedCourseTitle({ value }))
            ),
            h.div.class("admin-field").children(
              h.label("Slug (URL)"),
              h.input.id("c-slug").attr("placeholder", "ai-foundations")
                .value(model.courseSlug).on("input", ({ value }) => M.ChangedCourseSlug({ value }))
            ),
            h.div.class("admin-field").children(
              h.label("Description"),
              h.textarea.id("c-desc").value(model.courseDesc).on("input", ({ value }) => M.ChangedCourseDesc({ value }))
            ),
            h.button.class("admin-btn").id("c-submit").attr("disabled", model.creating ? "" : undefined)
              .on("click", M.ClickedCreateCourse()).children("Create course"),
            h.div.class(statusClass(model.courseStatus)).id("c-status").children(model.courseStatus.text)
          ),
          h.div.class("admin-card").children(
            h.h2("Add a lesson"),
            h.div.class("admin-field").children(
              h.label("Course"),
              h.select.id("l-course").value(model.lessonCourse)
                .on("change", ({ value }) => M.ChangedLessonCourse({ value }))
                .children(
                  ...(courses === null
                    ? []
                    : courses.length === 0
                    ? [h.option.attr("value", "").children("(create a course first)")]
                    : courses.map((c) => h.option.key(c.id).attr("value", c.id).children(c.title)))
                )
            ),
            h.div.class("admin-field").children(
              h.label("Lesson title"),
              h.input.id("l-title").attr("placeholder", "e.g. What is a neural network?")
                .value(model.lessonTitle).on("input", ({ value }) => M.ChangedLessonTitle({ value }))
            ),
            h.div.class("admin-field").children(
              h.label("Description (optional)"),
              h.textarea.id("l-desc").value(model.lessonDesc).on("input", ({ value }) => M.ChangedLessonDesc({ value }))
            ),
            h.div.class("admin-field").children(
              h.label("Video file"),
              h.input.key(`file-${model.fileInputKey}`).id("l-file").attrs({ type: "file", accept: "video/*" })
                .on("change", ({ files }) => M.ChoseFile({ file: files[0] ?? null }))
            ),
            h.button.class("admin-btn").id("l-submit").attr("disabled", model.uploading ? "" : undefined)
              .on("click", M.ClickedUpload()).children("Process & upload lesson"),
            h.div.class("progress-track").id("l-progress").attr("hidden", hidden(model.progress !== null)).children(
              h.div.class("progress-fill").id("l-progress-fill").style({ width: `${Math.round((model.progress ?? 0) * 100)}%` })
            ),
            h.div.class(statusClass(model.lessonStatus)).id("l-status").children(model.lessonStatus.text)
          ),
          h.div.class("admin-card").children(
            h.h2("Existing courses"),
            h.div.id("course-list").children(
              ...(courses === null
                ? [h.p.class("admin-muted").children("Loading…")]
                : courses.length === 0
                ? [h.p.class("admin-muted").children("No courses yet — create one above.")]
                : courses.map((c) =>
                  h.div.key(c.id).class("course-list-item").children(
                    h.span(c.title, " ", h.span.class("admin-muted").children("/" + c.slug)),
                    h.span.class("admin-muted").children(c.lessonCount + " lesson(s)" + (c.isActive ? "" : " · inactive"))
                  )
                ))
            )
          )
        )
      )
    )
  }
})
