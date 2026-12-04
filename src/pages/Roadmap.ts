import { Effect, Schema } from "effect"
import { Command, Head, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlHead } from "effect/ui/html"
import { Navbar } from "../components/Navbar.ts"
import { SiteFooter } from "../components/Footer.ts"
import { fontAwesome } from "../components/head.ts"
import { withPosthog } from "../lib/analytics.ts"
import { api, convexAction } from "../lib/convex.ts"
import pageCss from "../styles/pages/roadmap.css?url"

// Body classes per step, which the page CSS keys on.
const STEP_NAMES = ["intro", "email", "phone", "ship", "ai", "thankyou"] as const

const Field = Schema.Literals([
  "firstName",
  "lastName",
  "email",
  "phone",
  "phoneCountryCode",
  "street",
  "city",
  "state",
  "country",
  "zip",
  "aiLevel",
  "primaryGoal",
  "weeklyHours"
])
type Field = typeof Field.Type

const M = UiSchema.TaggedEnum({
  Changed: { field: Field, value: Schema.String },
  ClickedStart: {},
  ClickedNext: { from: Schema.Number },
  ClickedBack: { to: Schema.Number },
  ClickedFinish: {},
  Submitted: {},
  FailedSubmit: {},
  ClickedReset: {},
  Scrolled: { step: Schema.Number },
  Focused: {}
})

const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const phoneRx = /^[0-9\s()\-+.]{7,}$/
const shipFields = ["street", "city", "state", "country", "zip"] as const

// AI experience level → business stage label sent with the lead.
const STAGE: Record<string, string> = {
  curious: "Stage 1: Monetize",
  dabbler: "Stage 2: Scale",
  builder: "Stage 3: Systemize",
  shipper: "Stage 4: Exit"
}

// The first field of each step, focused on arrival as before.
const emailRef = Html.ref("rm-email", "input")
const phoneCountryRef = Html.ref("rm-phone-country", "select")
const streetRef = Html.ref("rm-street", "input")
const levelRef = Html.ref("rm-level", "select")
const focusStep = (step: number) =>
  step === 1
    ? HtmlCommand.focus(emailRef, () => M.Focused())
    : step === 2
    ? HtmlCommand.focus(phoneCountryRef, () => M.Focused())
    : step === 3
    ? HtmlCommand.focus(streetRef, () => M.Focused())
    : step === 4
    ? HtmlCommand.focus(levelRef, () => M.Focused())
    : undefined

// Scrolls to the top, then waits the old 120ms before focusing.
const ScrollToTop = Command.make("ScrollToTop", { args: { step: Schema.Number } }, ({ step }) =>
  Effect.sync(() => window.scrollTo({ top: 0, behavior: "smooth" })).pipe(
    Effect.andThen(Effect.sleep("120 millis")),
    Effect.as(M.Scrolled({ step }))
  ))

const Lead = Schema.Struct({
  firstName: Schema.String,
  lastName: Schema.String,
  email: Schema.String,
  phone: Schema.String,
  phoneCountryCode: Schema.String,
  street: Schema.String,
  city: Schema.String,
  state: Schema.String,
  country: Schema.String,
  zip: Schema.String,
  aiLevel: Schema.String,
  primaryGoal: Schema.String,
  weeklyHours: Schema.String
})

// Saves the lead in Convex, then links the PostHog person to the email.
const SubmitLead = Command.make("SubmitLead", { args: Lead }, (lead) => {
  const stage = STAGE[lead.aiLevel] ?? STAGE.curious!
  return convexAction(api.leads.submitRoadmapLead, {
    firstName: lead.firstName,
    lastName: lead.lastName || undefined,
    email: lead.email,
    phone: lead.phone || undefined,
    phoneCountryCode: lead.phoneCountryCode || "+1",
    shippingStreet: lead.street || undefined,
    shippingCity: lead.city || undefined,
    shippingState: lead.state || undefined,
    shippingCountry: lead.country || undefined,
    shippingZip: lead.zip || undefined,
    aiLevel: lead.aiLevel,
    primaryGoal: lead.primaryGoal,
    weeklyHours: lead.weeklyHours,
    stage,
    source: "ai-proficiency-roadmap",
    referrer: document.referrer || undefined,
    userAgent: navigator.userAgent || undefined
  }).pipe(
    Effect.tap(() =>
      withPosthog((posthog) => {
        posthog.identify(lead.email, {
          email: lead.email,
          first_name: lead.firstName,
          last_name: lead.lastName || undefined,
          ai_level: lead.aiLevel,
          primary_goal: lead.primaryGoal,
          weekly_hours: lead.weeklyHours,
          stage
        })
        posthog.capture("roadmap_lead_submitted", { source: "ai-proficiency-roadmap", stage })
      })
    ),
    Effect.as(M.Submitted()),
    Effect.catch((error) => Effect.logError("[roadmap] submit failed", error).pipe(Effect.as(M.FailedSubmit())))
  )
})

const Model = Schema.Struct({
  step: Schema.Number,
  firstName: Schema.String,
  lastName: Schema.String,
  email: Schema.String,
  phone: Schema.String,
  phoneCountryCode: Schema.String,
  street: Schema.String,
  city: Schema.String,
  state: Schema.String,
  country: Schema.String,
  zip: Schema.String,
  aiLevel: Schema.String,
  primaryGoal: Schema.String,
  weeklyHours: Schema.String,
  invalid: Schema.Array(Field),
  aiError: Schema.Boolean,
  submitting: Schema.Boolean,
  submitError: Schema.Boolean
})

const downstream = {
  email: "",
  phone: "",
  phoneCountryCode: "+1",
  street: "",
  city: "",
  state: "",
  country: "",
  zip: "",
  aiLevel: "",
  primaryGoal: "",
  weeklyHours: ""
}

export const Roadmap = Html.component({
  name: "Roadmap",
  model: Model,
  message: M
}).make({
  init: () => ({
    step: 0,
    firstName: "",
    lastName: "",
    ...downstream,
    invalid: [],
    aiError: false,
    submitting: false,
    submitError: false
  }),
  update: {
    Changed: ($, { field, value }) => {
      const model = $.model
      const next = $.evolve({ [field]: value, invalid: model.invalid.filter((f) => f !== field) })
      const ai = { ...model, [field]: value }
      return model.aiError && ai.aiLevel && ai.primaryGoal && ai.weeklyHours ? next.evolve({ aiError: false }) : next
    },
    ClickedStart: ($) => $.model.firstName.trim() ? $.evolve({ step: 1 }).run(ScrollToTop.make({ step: 1 })) : $,
    ClickedNext: ($, { from }) => {
      const m = $.model
      const bad: Array<Field> = from === 1
        ? (emailRx.test(m.email.trim()) ? [] : ["email"])
        : from === 2
        ? (phoneRx.test(m.phone.trim()) ? [] : ["phone"])
        : shipFields.filter((f) => !m[f].trim())
      if (bad.length) return $.evolve({ invalid: [...m.invalid.filter((f) => !bad.includes(f)), ...bad] })
      return $.evolve({ step: from + 1 }).run(ScrollToTop.make({ step: from + 1 }))
    },
    ClickedBack: ($, { to }) => $.evolve({ step: to }).run(ScrollToTop.make({ step: to })),
    ClickedFinish: ($) => {
      const m = $.model
      if (!m.aiLevel || !m.primaryGoal || !m.weeklyHours) return $.evolve({ aiError: true })
      if (m.submitting) return $
      const t = (v: string) => v.trim()
      return $.evolve({ submitting: true, submitError: false }).run(SubmitLead.make({
        firstName: t(m.firstName),
        lastName: t(m.lastName),
        email: t(m.email),
        phone: t(m.phone),
        phoneCountryCode: m.phoneCountryCode,
        street: t(m.street),
        city: t(m.city),
        state: t(m.state),
        country: t(m.country),
        zip: t(m.zip),
        aiLevel: m.aiLevel,
        primaryGoal: m.primaryGoal,
        weeklyHours: m.weeklyHours
      }))
    },
    Submitted: ($) => $.evolve({ submitting: false, step: 5 }).run(ScrollToTop.make({ step: 5 })),
    FailedSubmit: ($) => $.evolve({ submitting: false, submitError: true }),
    // Keeps the name; clears everything after it.
    ClickedReset: ($) => $.evolve({ ...downstream, invalid: [], aiError: false, step: 0 }).run(ScrollToTop.make({ step: 0 })),
    Scrolled: ($, { step }) => {
      const focus = step === $.model.step ? focusStep(step) : undefined
      return focus ? $.run(focus) : $
    },
    Focused: ($) => $
  },
  head: ({ model }) => [
    Head.title("100 Hours Back AI Roadmap"),
    HtmlHead.meta({ name: "description", content: "Get your free 100 Hours Back AI Roadmap in under 30 seconds." }),
    fontAwesome,
    HtmlHead.link({ rel: "stylesheet", href: pageCss }),
    HtmlHead.bodyClass(["roadmap-page", `step-${STEP_NAMES[model.step] ?? "email"}`])
  ],
  view: (h, model) => {
    const screen = (i: number) => model.step === i && "active"
    const bad = (field: Field) => model.invalid.includes(field) && "invalid"
    const enter = (msg: typeof M.Type) => ({ key, composing }: { key: string; composing: boolean }) =>
      key === "Enter" && !composing ? msg : undefined
    return h.div.class("page").children(
      Navbar(h, { props: { desktop: [
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Dropdown", label: "Learning", items: [{ label: "100 Hours Back AI Roadmap", href: "/roadmap" }] },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" }
            ], mobile: [
              { _tag: "Link", label: "Events", href: "/events" },
              { _tag: "Link", label: "Coaching", href: "/coaching" },
              { _tag: "Dropdown", label: "Learning", items: [{ label: "100 Hours Back AI Roadmap", href: "/roadmap" }] },
              { _tag: "Link", label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { _tag: "Link", label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { _tag: "Link", label: "Newsletter", href: "/newsletter" }
            ], cta: { href: "https://form.typeform.com/to/VrRYF3dQ", full: "BOOK A FREE CALL", short: "BOOK", mobile: "BOOK A FREE CALL", target: "_blank", rel: "noopener", typeform: { id: "VrRYF3dQ", medium: "roadmap-cta" }, mobileTypeform: { id: "VrRYF3dQ", medium: "roadmap-cta-mobile" } } } }),
      h.main.class("rm-main").children(
        h.section.class("stage").id("stage").children(
          h.div.class("page-head").id("pageHead").children(
            h.h1.class("page-h1").id("pageH1").children("Get Your Free 100 Hours Back AI Roadmap In Under 30 Seconds."),
            h.p.class("page-sub").children(
              "A short PDF mapping the ",
              h.b("levels of AI mastery"),
              " from beginner to expert and how to reach each stage."
            ),
            h.div.class("mock-preview").attr("aria-hidden", "true").children(
              h.div.class("sheet front").children(
                h.div.class("m-head").children("Your 100 Hours Back AI Roadmap"),
                h.div.class("m-body").children(
                  h.div.class("m-col").children(
                    h.div.class("m-title"),
                    h.div.class("m-row accent short"),
                    h.div.class("m-row med"),
                    h.div.class("m-row short"),
                    h.div.class("m-row med"),
                    h.div.class("m-row accent short")
                  ),
                  h.div.class("m-col").children(
                    h.div.class("m-title"),
                    h.div.class("m-row med"),
                    h.div.class("m-row short"),
                    h.div.class("m-row accent med"),
                    h.div.class("m-row short"),
                    h.div.class("m-row med")
                  ),
                  h.div.class("m-col").children(
                    h.div.class("m-title"),
                    h.div.class("m-row short"),
                    h.div.class("m-row med"),
                    h.div.class("m-row accent short"),
                    h.div.class("m-row med"),
                    h.div.class("m-row short")
                  )
                )
              )
            )
          ),
          h.section.class("screen intro", screen(0)).attr("data-screen", "intro").children(
            h.h2.class("step-q").children("What's your ", h.b("name?")),
            h.div.class("name-fields").children(
              h.input.id("in-first").attrs({ type: "text", autocomplete: "given-name", placeholder: "First Name", "aria-label": "First name" })
                .value(model.firstName).on("input", ({ value }) => M.Changed({ field: "firstName", value }))
                .on("keydown", enter(M.ClickedStart()), { preventDefault: true }),
              " ",
              h.input.id("in-last").attrs({ type: "text", autocomplete: "family-name", placeholder: "Last Name", "aria-label": "Last name" })
                .value(model.lastName).on("input", ({ value }) => M.Changed({ field: "lastName", value }))
                .on("keydown", enter(M.ClickedStart()), { preventDefault: true })
            ),
            h.div.class("step-nav").children(
              h.button.class("rm-primary").id("btn-start").attrs({ type: "button", disabled: model.firstName.trim() ? undefined : "" })
                .on("click", M.ClickedStart()).children("LET'S START ", h.span.class("arrow").children("→"))
            )
          ),
          h.section.class("screen form-step", screen(1)).attr("data-screen", "q-email").children(
            h.h2.class("step-q").id("h-email").children("Where should I ", h.b("email"), " it to?"),
            h.div.class("form-field").children(
              h.input.ref(emailRef).id("in-email").class(bad("email")).attrs({ type: "email", autocomplete: "email", placeholder: "BUSINESS EMAIL ADDRESS", "aria-label": "Email address" })
                .value(model.email).on("input", ({ value }) => M.Changed({ field: "email", value }))
                .on("keydown", enter(M.ClickedNext({ from: 1 })), { preventDefault: true }),
              h.div.class("err").children("Please enter a valid email address.")
            ),
            h.div.class("step-nav").children(
              h.button.class("rm-primary").on("click", M.ClickedNext({ from: 1 })).attr("type", "button").children("Continue ", h.span.class("arrow").children("→")),
              " ",
              h.button.class("rm-back").on("click", M.ClickedBack({ to: 0 })).attr("type", "button").children("← Previous")
            )
          ),
          h.section.class("screen form-step", screen(2)).attr("data-screen", "q-phone").children(
            h.h2.class("step-q").children("What is your ", h.b("phone number?")),
            h.div.class("form-field").children(
              h.div.class("phone-row").children(
                h.div.class("select-wrap").children(
                  h.select.ref(phoneCountryRef).id("sel-phone-country").attrs({ autocomplete: "tel-country-code", "aria-label": "Phone country code" })
                    .value(model.phoneCountryCode).on("change", ({ value }) => M.Changed({ field: "phoneCountryCode", value })).children(
                    h.option.attr("value", "+1").children("US/CA +1"),
                    h.option.attr("value", "+44").children("UK +44"),
                    h.option.attr("value", "+61").children("AU +61"),
                    h.option.attr("value", "+64").children("NZ +64"),
                    h.option.attr("value", "+353").children("IE +353"),
                    h.option.attr("value", "+971").children("UAE +971"),
                    h.option.attr("value", "+91").children("IN +91")
                  )
                ),
                h.input.id("in-phone").class(bad("phone")).attrs({ type: "tel", autocomplete: "tel-national", inputmode: "tel", placeholder: "Phone number", "aria-label": "Phone number" })
                  .value(model.phone).on("input", ({ value }) => M.Changed({ field: "phone", value }))
                  .on("keydown", enter(M.ClickedNext({ from: 2 })), { preventDefault: true })
              ),
              h.div.class("err").children("This phone number is either invalid or in the wrong format.")
            ),
            h.div.class("step-nav").children(
              h.button.class("rm-primary").on("click", M.ClickedNext({ from: 2 })).attr("type", "button").children("Continue ", h.span.class("arrow").children("→")),
              " ",
              h.button.class("rm-back").on("click", M.ClickedBack({ to: 1 })).attr("type", "button").children("← Previous")
            )
          ),
          h.section.class("screen form-step", screen(3)).attr("data-screen", "q-ship").children(
            h.h2.class("step-q").children("What's your ", h.b("shipping address?")),
            h.div.class("ship-grid").children(
              h.div.class("form-field span-2").children(
                h.input.ref(streetRef).id("in-street").class(bad("street")).attrs({ type: "text", placeholder: "Street Address", autocomplete: "street-address", "aria-label": "Street address" })
                  .value(model.street).on("input", ({ value }) => M.Changed({ field: "street", value }))
                  .on("keydown", enter(M.ClickedNext({ from: 3 })), { preventDefault: true }),
                h.div.class("err").children("Please complete this required field.")
              ),
              h.div.class("form-field").children(
                h.input.id("in-city").class(bad("city")).attrs({ type: "text", placeholder: "City", autocomplete: "address-level2", "aria-label": "City" })
                  .value(model.city).on("input", ({ value }) => M.Changed({ field: "city", value }))
                  .on("keydown", enter(M.ClickedNext({ from: 3 })), { preventDefault: true }),
                h.div.class("err").children("Please complete this required field.")
              ),
              h.div.class("form-field").children(
                h.input.id("in-state").class(bad("state")).attrs({ type: "text", placeholder: "State/Region", autocomplete: "address-level1", "aria-label": "State or region" })
                  .value(model.state).on("input", ({ value }) => M.Changed({ field: "state", value }))
                  .on("keydown", enter(M.ClickedNext({ from: 3 })), { preventDefault: true }),
                h.div.class("err").children("Please complete this required field.")
              ),
              h.div.class("form-field").children(
                h.input.id("in-country").class(bad("country")).attrs({ type: "text", placeholder: "Country/Region", autocomplete: "country-name", "aria-label": "Country or region" })
                  .value(model.country).on("input", ({ value }) => M.Changed({ field: "country", value }))
                  .on("keydown", enter(M.ClickedNext({ from: 3 })), { preventDefault: true }),
                h.div.class("err").children("Please complete this required field.")
              ),
              h.div.class("form-field").children(
                h.input.id("in-zip").class(bad("zip")).attrs({ type: "text", placeholder: "Zip Code / Postal", autocomplete: "postal-code", "aria-label": "Zip or postal code" })
                  .value(model.zip).on("input", ({ value }) => M.Changed({ field: "zip", value }))
                  .on("keydown", enter(M.ClickedNext({ from: 3 })), { preventDefault: true }),
                h.div.class("err").children("Please complete this required field.")
              )
            ),
            h.div.class("step-nav").children(
              h.button.class("rm-primary").on("click", M.ClickedNext({ from: 3 })).attr("type", "button").children("Continue ", h.span.class("arrow").children("→")),
              " ",
              h.button.class("rm-back").on("click", M.ClickedBack({ to: 2 })).attr("type", "button").children("← Previous")
            )
          ),
          h.section.class("screen form-step", screen(4)).attr("data-screen", "q-ai").children(
            h.h2.class("step-q").children("Where are you in your ", h.b("AI journey?")),
            h.div.class("dd-grid").children(
              h.div.class("form-field").children(
                h.label("Current AI experience", h.span.class("req").children("*")),
                h.div.class("select-wrap").children(
                  h.select.ref(levelRef).id("sel-level").attr("aria-label", "Current AI experience")
                    .value(model.aiLevel).on("change", ({ value }) => M.Changed({ field: "aiLevel", value })).children(
                    h.option.attr("value", "").children("Select one…"),
                    h.option.attr("value", "curious").children("Curious: I've just played with ChatGPT"),
                    h.option.attr("value", "dabbler").children("Dabbler: I use prompts or Cursor regularly"),
                    h.option.attr("value", "builder").children("Builder: shipped 1–2 LLM tools"),
                    h.option.attr("value", "shipper").children("Shipper: I run AI features in production")
                  )
                )
              ),
              h.div.class("form-field").children(
                h.label("Primary goal for the next 90 days", h.span.class("req").children("*")),
                h.div.class("select-wrap").children(
                  h.select.id("sel-goal").attr("aria-label", "Primary goal for the next 90 days")
                    .value(model.primaryGoal).on("change", ({ value }) => M.Changed({ field: "primaryGoal", value })).children(
                    h.option.attr("value", "").children("Select one…"),
                    h.option.attr("value", "automate").children("Automate my work (reclaim hours)"),
                    h.option.attr("value", "product").children("Build & ship an AI product"),
                    h.option.attr("value", "career").children("Level up my career / role"),
                    h.option.attr("value", "agency").children("Start an AI agency or offer")
                  )
                )
              ),
              h.div.class("form-field").children(
                h.label("Hours per week you'll commit", h.span.class("req").children("*")),
                h.div.class("select-wrap").children(
                  h.select.id("sel-time").attr("aria-label", "Hours per week you will commit")
                    .value(model.weeklyHours).on("change", ({ value }) => M.Changed({ field: "weeklyHours", value })).children(
                    h.option.attr("value", "").children("Select one…"),
                    h.option.attr("value", "light").children("1–3 hrs / week, slow & steady"),
                    h.option.attr("value", "balanced").children("4–7 hrs / week, recommended"),
                    h.option.attr("value", "heavy").children("8–12 hrs / week, serious"),
                    h.option.attr("value", "obsessed").children("13+ hrs / week, full-send")
                  )
                )
              )
            ),
            h.div.class("err").id("err-ai").attr("style", `text-align:center;max-width:420px;margin:.5rem auto 0;display:${model.aiError ? "block" : "none"};`).children("Please complete all required fields."),
            h.div.class("submit-err", model.submitError && "show").id("submit-err").children("Something went wrong saving your roadmap. Please try again in a moment."),
            h.div.class("step-nav").children(
              h.button.class("rm-primary", model.submitting && "loading").id("btn-finish").attrs({ type: "button", disabled: model.submitting ? "" : undefined })
                .on("click", M.ClickedFinish()).children("Get my 100 Hours Back AI Roadmap ", h.span.class("arrow").children("→")),
              " ",
              h.button.class("rm-back").on("click", M.ClickedBack({ to: 3 })).attr("type", "button").children("← Previous")
            )
          ),
          h.section.class("screen thankyou", screen(5)).attr("data-screen", "thankyou").children(
            h.div.class("ty-card").children(
              h.div.class("ty-check").attr("aria-hidden", "true").children(
                h.svg.attrs({ viewBox: "0 0 32 32", width: "32", height: "32", fill: "none", stroke: "#fff", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" }).children(h.path.attr("d", "M6 16.5 L13 23 L26 9"))
              ),
              h.h2.class("ty-title").children("You're on the waitlist, ", h.span.id("ty-name").children(model.firstName.trim() || "friend"), "!"),
              h.p.class("ty-congrats").children(
                "The 100 Hours Back AI Roadmap isn't quite finished yet. I'll email you the moment it ships — no spam in between."
              ),
              h.div.class("ty-book").children(
                h.h3.class("ty-book-head").children("Book a free follow-up call while you wait"),
                h.p.class("ty-book-sub").children(
                  "Pick a time and we'll talk through where you're at with AI right now and what you're trying to build."
                ),
                h.iframe.class("ty-cal-embed").attrs({ src: "https://cal.com/matthew-feroz/roadmap", title: "Book a free roadmap follow-up call", loading: "lazy" })
              ),
              h.p.class("ty-inbetween").children("Free videos on my YouTube channel are the best place to start."),
              h.a.class("rm-primary ty-cta").attrs({ href: "https://www.youtube.com/@MattFeroz", target: "_blank", rel: "noopener" }).children("Watch on YouTube ", h.span.class("arrow").children("→")),
              " ",
              h.button.class("rm-back ty-reset").on("click", M.ClickedReset()).attr("type", "button").children("Start over")
            )
          ),
          h.div.class("stage-footer").id("stageFooter").children(
            h.div.class("intro-bullets").children(
              h.div.class("b").children(h.span("Get your 100 Hours Back AI Roadmap in ", h.b("less than 30 seconds"))),
              h.div.class("b").children(h.span("Built on 4 years of experience with AI tools"))
            ),
            h.p.class("secondary-note").children(
              "By providing your information you consent to Matt Feroz contacting you by email about your roadmap, occasional lessons, and course launches. We don't sell your data. By continuing you agree to our ",
              h.a.attr("href", "/privacy").children("Privacy Policy"),
              " and ",
              h.a.attr("href", "/terms").children("Terms of Service"),
              "."
            ),
            h.p.class("secondary-note").children(
              "Disclaimer: This roadmap is for educational and informational purposes only. It is not financial, legal, tax, investment, medical, or professional advice, and results are not guaranteed."
            )
          )
        )
      ),
      SiteFooter(h, [
              { label: "Sponsorship", href: "/sponsorship" },
              { label: "YouTube", href: "https://www.youtube.com/@MattFeroz", target: "_blank" },
              { label: "Instagram", href: "https://www.instagram.com/mattferoz", target: "_blank" },
              { label: "Newsletter", href: "/newsletter" },
              { label: "Community", href: "https://www.skool.com/feroz-academy-1644", target: "_blank", rel: "noopener" },
              { label: "Terms & Conditions", href: "/terms" },
              { label: "Privacy Policy", href: "/privacy" }
            ])
    )
  }
})
