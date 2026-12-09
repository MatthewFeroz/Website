import { Schema } from "effect"
import { Router, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { About } from "./pages/About.ts"
import { Account } from "./pages/Account.ts"
import { AiCoaching } from "./pages/AiCoaching.ts"
import { AiCoachingCeos } from "./pages/AiCoachingCeos.ts"
import { AiCoachingLawyers } from "./pages/AiCoachingLawyers.ts"
import { AiCoachingSurgeons } from "./pages/AiCoachingSurgeons.ts"
import { Coaching } from "./pages/Coaching.ts"
import { Contact } from "./pages/Contact.ts"
import { Events } from "./pages/Events.ts"
import { Guide } from "./pages/Guide.ts"
import { Privacy } from "./pages/Privacy.ts"
import { Resume } from "./pages/Resume.ts"
import { Roadmap } from "./pages/Roadmap.ts"
import { Sponsorship } from "./pages/Sponsorship.ts"
import { Terms } from "./pages/Terms.ts"
import { Article } from "./pages/articles/Article.ts"
import { Articles } from "./pages/articles/Articles.ts"
import { T3Code } from "./pages/t3code/T3Code.ts"
import { Course } from "./pages/courses/Course.ts"
import { Courses } from "./pages/courses/Courses.ts"
import { CoursesAdmin } from "./pages/courses/CoursesAdmin.ts"
import { Newsletter } from "./pages/newsletter/Newsletter.ts"
import { NewsletterConfirm } from "./pages/newsletter/NewsletterConfirm.ts"
import { Platform } from "./pages/platform/Platform.ts"
import { PlatformSuccess } from "./pages/platform/PlatformSuccess.ts"
import { Diagnostic } from "./pages/quizzes/Diagnostic.ts"
import { DiagnosticQuiz } from "./pages/quizzes/DiagnosticQuiz.ts"
import { DiagnosticResults } from "./pages/quizzes/DiagnosticResults.ts"
import { Quiz } from "./pages/quizzes/Quiz.ts"
import { QuizDashboard } from "./pages/quizzes/QuizDashboard.ts"
import { QuizResources } from "./pages/quizzes/QuizResources.ts"
import { Quizzes } from "./pages/quizzes/Quizzes.ts"
import { Home } from "./pages/Home.ts"
import { NotFound } from "./pages/NotFound.ts"
import { SITE_URL } from "./lib/site.ts"
import { AppRoute } from "./routes.ts"

// No canonical for the 404 page, or for pages whose content depends on the
// query string (each course and quiz is its own page).
const noCanonical: ReadonlySet<AppRoute["_tag"]> = new Set(["NotFound", "Course", "Quiz"])

const AppMessage = UiSchema.TaggedEnum({ ChangedRoute: { route: AppRoute } })

// The root holds the current route and renders its page. Each page is keyed
// by its path, so navigating mounts a fresh page with fresh state.
export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ route: AppRoute }),
  message: AppMessage
}).make({
  init: ($) => ({ route: $.props.route }),
  update: { ChangedRoute: ($, { route }) => $.evolve({ route }) },
  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessage.ChangedRoute({ route }))
  ],
  // Every page gets a canonical URL on the production origin, without the
  // query string. A page that sets its own canonical overrides this one.
  head: ({ model: { route } }) => [
    HtmlHead.lang("en"),
    ...(noCanonical.has(route._tag)
      ? []
      : [HtmlHead.link({ rel: "canonical", href: SITE_URL + AppRoute.printPath(route) })])
  ],
  view: (h, { route }) => {
    const key = AppRoute.printPath(route)
    return AppRoute.match(route, {
      Home: () => Home(h, { key }),
      About: () => About(h, { key }),
      Coaching: () => Coaching(h, { key }),
      Contact: () => Contact(h, { key }),
      Guide: () => Guide(h, { key }),
      AiCoaching: () => AiCoaching(h, { key }),
      AiCoachingCeos: () => AiCoachingCeos(h, { key }),
      AiCoachingLawyers: () => AiCoachingLawyers(h, { key }),
      AiCoachingSurgeons: () => AiCoachingSurgeons(h, { key }),
      Articles: () => Articles(h, { key }),
      Article: (route) => Article(h, { key, props: { slug: route.params.slug } }),
      Account: () => Account(h, { key }),
      Courses: () => Courses(h, { key }),
      Course: (route) => Course(h, { key, props: { slug: route.search.slug ?? "" } }),
      CoursesAdmin: () => CoursesAdmin(h, { key }),
      Events: () => Events(h, { key }),
      Newsletter: (route) =>
        Newsletter(h, { key, props: { confirmed: route.search.confirmed ?? null, reason: route.search.reason ?? null } }),
      NewsletterConfirm: (route) => NewsletterConfirm(h, { key, props: { token: route.search.token ?? null } }),
      Platform: () => Platform(h, { key }),
      PlatformSuccess: (route) => PlatformSuccess(h, { key, props: { sessionId: route.search.session_id ?? null } }),
      Privacy: () => Privacy(h, { key }),
      Terms: () => Terms(h, { key }),
      Resume: () => Resume(h, { key }),
      Roadmap: () => Roadmap(h, { key }),
      Sponsorship: () => Sponsorship(h, { key }),
      T3Code: () => T3Code(h, { key }),
      Quizzes: () => Quizzes(h, { key }),
      Quiz: (route) => Quiz(h, { key, props: { id: route.search.id ?? null } }),
      QuizDashboard: () => QuizDashboard(h, { key }),
      QuizResources: () => QuizResources(h, { key }),
      Diagnostic: () => Diagnostic(h, { key }),
      DiagnosticQuiz: () => DiagnosticQuiz(h, { key }),
      DiagnosticResults: () => DiagnosticResults(h, { key }),
      NotFound: () => NotFound(h, { key })
    })
  }
})
