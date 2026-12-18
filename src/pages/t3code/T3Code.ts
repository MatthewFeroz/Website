import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { articlePath } from "../../articles/index.ts"
import { SiteFooter } from "../../components/Footer.ts"
import { WatchNext } from "../../components/WatchNext.ts"
import { Navbar } from "../../components/Navbar.ts"
import { mattFeroz, SITE_URL } from "../../lib/site.ts"
import pageCss from "../../styles/pages/t3-code.css?url"
import {
  checkedOn,
  cliCommands,
  type Command,
  contributions,
  faqs,
  fixes,
  isoDuration,
  mergedPrs,
  setupSteps,
  thumbnailUrl,
  timestamp,
  type Video,
  type VideoKind,
  videos,
  workflows,
  youtubeUrl
} from "./content.ts"

const PAGE_URL = `${SITE_URL}/t3-code`
const HEADLINE = "How I use T3 Code"
const TITLE = `${HEADLINE} | Matt Feroz's workflows and setup`
const IMAGE = `https://i.ytimg.com/vi/${workflows[0].article.video.id}/maxresdefault.jpg`
const DESCRIPTION =
  "T3 Code maintainer Matt Feroz shows how he switches from Claude Code to Codex mid-thread, runs agents from his phone and reviews AI-written pull requests."

const external = { target: "_blank", rel: "noopener" }

const groups: ReadonlyArray<{ readonly kind: VideoKind; readonly heading: string; readonly intro: string }> = [
  {
    kind: "walkthrough",
    heading: "Feature walkthroughs",
    intro: "Screen-recorded tours of T3 Code. Start here if you're new."
  },
  {
    kind: "conversation",
    heading: "Workflows, contributing and interviews",
    intro: "How maintainers and contributors actually use T3 Code, and how to get a PR merged."
  }
]

const personRef = { "@id": mattFeroz["@id"] }

const structuredData = HtmlHead.jsonLd({
  "@context": "https://schema.org",
  "@graph": [
    mattFeroz,
    {
      "@type": "SoftwareApplication",
      "@id": `${PAGE_URL}#t3-code`,
      name: "T3 Code",
      url: "https://t3.codes",
      maintainer: personRef,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Windows, Linux, iOS, Android",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
    },
    {
      "@type": "TechArticle",
      "@id": `${PAGE_URL}#guide`,
      headline: HEADLINE,
      image: IMAGE,
      description: DESCRIPTION,
      url: PAGE_URL,
      mainEntityOfPage: PAGE_URL,
      dateModified: "2026-12-18",
      author: personRef,
      about: { "@id": `${PAGE_URL}#t3-code` },
      hasPart: workflows.map((workflow) => ({
        "@type": "WebPageElement",
        "@id": `${PAGE_URL}#${workflow.id}`,
        name: workflow.title,
        url: `${PAGE_URL}#${workflow.id}`,
        citation: `${SITE_URL}${articlePath(workflow.article)}`
      }))
    },
    {
      "@type": "ItemList",
      "@id": `${PAGE_URL}#videos`,
      name: "T3 Code video tutorials by Matt Feroz",
      itemListElement: videos.map((video, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "VideoObject",
          name: video.title,
          description: video.summary,
          thumbnailUrl: thumbnailUrl(video.id),
          uploadDate: video.published.iso,
          duration: isoDuration(video.seconds),
          embedUrl: `https://www.youtube.com/embed/${video.id}`,
          creator: personRef
        }
      }))
    },
    {
      "@type": "FAQPage",
      "@id": `${PAGE_URL}#faq`,
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer }
      }))
    }
  ]
})

const codeBlock = <M>(h: Html.H<M>, code: string) => h.pre.class("t3-code-block").children(h.code(code))

const commandList = <M>(h: Html.H<M>, commands: ReadonlyArray<Command>) =>
  h.div.class("t3-commands").children(
    ...commands.map((command) =>
      h.div.class("t3-command").children(h.p.class("t3-command-label").children(command.label), codeBlock(h, command.code))
    )
  )

const videoCard = <M>(h: Html.H<M>, video: Video) =>
  h.article.class("t3-video").attr("id", `video-${video.id}`).children(
    h.a.class("t3-video-thumb").attrs({ href: youtubeUrl(video.id), ...external, "aria-label": `Watch ${video.title} on YouTube` }).children(
      h.img.attrs({
        src: thumbnailUrl(video.id),
        alt: "",
        width: "480",
        height: "360",
        loading: "lazy",
        decoding: "async"
      }),
      h.span.class("t3-video-length").children(timestamp(video.seconds))
    ),
    h.div.class("t3-video-body").children(
      h.h4.class("t3-video-title").children(h.a.attrs({ href: youtubeUrl(video.id), ...external }).children(video.title)),
      h.p.class("t3-video-meta").children(
        h.time.attr("datetime", video.published.iso).children(video.published.label),
        ` · ${timestamp(video.seconds)}`
      ),
      h.p.children(video.summary),
      h.h5("In this video"),
      h.ul.class("t3-moments").children(
        ...video.moments.map((moment) =>
          h.li.children(
            h.a.class("t3-moment-time").attrs({ href: youtubeUrl(video.id, moment.at), ...external }).children(timestamp(moment.at)),
            " ",
            moment.text
          )
        )
      ),
      ...(video.tryIt
        ? [h.h5(video.tryIt.heading), h.ol.class("t3-try").children(...video.tryIt.steps.map((step) => h.li(step)))]
        : []),
      ...(video.note ? [h.p.class("t3-note").children(video.note)] : []),
      video.id === "TsE7IGgCrTY" ? h.p(WatchNext(h, video.id)) : null
    )
  )

export const T3Code = Html.component({
  name: "T3Code",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  head: () => [
    Head.title(TITLE),
    HtmlHead.meta({ name: "description", content: DESCRIPTION }),
    HtmlHead.meta({ property: "og:title", content: TITLE }),
    HtmlHead.meta({ property: "og:description", content: DESCRIPTION }),
    HtmlHead.meta({ property: "og:type", content: "article" }),
    HtmlHead.meta({ property: "og:url", content: PAGE_URL }),
    HtmlHead.meta({ property: "og:image", content: IMAGE }),
    HtmlHead.meta({ name: "twitter:card", content: "summary_large_image" }),
    structuredData,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main.class("t3").children(
        h.header.class("t3-hero").children(
          h.div.class("t3-byline").children(
            h.img.attrs({ src: "/images/profile/profilepicture.webp", alt: "", width: "44", height: "44" }),
            h.div.children(h.a.attr("href", "/").children("Matt Feroz"), h.span("T3 Code maintainer"))
          ),
          h.h1.class("t3-title").children(HEADLINE),
          h.p.class("t3-lead").children(
            "I started out ",
            h.a.attrs({ href: youtubeUrl("3X1SO0SFdOY", 1100), ...external }).children("DMing Theo bug reports"),
            ". Now I help maintain ",
            h.a.attrs({ href: "https://t3.codes", ...external }).children("T3 Code"),
            ", the open-source app I use to switch between Claude Code and Codex, run agents from my phone and review the pull requests they write."
          ),
          h.nav.class("t3-toc").attr("aria-label", "On this page").children(
            h.a.attr("href", "#workflows").children("Workflows"),
            h.a.attr("href", "#contributions").children("My PRs"),
            h.a.attr("href", "#setup").children("Setup"),
            h.a.attr("href", "#commands").children("Commands"),
            h.a.attr("href", "#fixes").children("Fixes"),
            h.a.attr("href", "#videos").children("Videos"),
            h.a.attr("href", "#faq").children("FAQ")
          )
        ),
        h.section.class("t3-section t3-workflows").attrs({ id: "workflows", "aria-label": "My T3 Code workflows" }).children(
          h.h2("Three T3 Code workflows to try in order"),
          h.p.class("t3-section-intro").children(
            "Start a task in Claude Code, hand it to Codex, then check on it from your phone. Once you have a pull request, use my review checklist. Each video opens at the relevant step."
          ),
          ...workflows.map((workflow) =>
            h.article.class("t3-workflow").attr("id", workflow.id).children(
              h.a.class("t3-video-thumb").attrs({
                href: youtubeUrl(workflow.article.video.id, workflow.at),
                ...external,
                "aria-label": `Watch on YouTube at ${timestamp(workflow.at)}. ${workflow.title}`
              }).children(
                h.img.attrs({ src: thumbnailUrl(workflow.article.video.id), alt: "", width: "480", height: "360" }),
                h.span.class("t3-video-length").children(`▶  Watch at ${timestamp(workflow.at)}`)
              ),
              h.div.children(
                h.h3(workflow.title),
                h.p(workflow.text),
                h.a.attr("href", articlePath(workflow.article)).children(`${workflow.link} →`)
              )
            )
          )
        ),
        h.section.class("t3-section").attr("id", "contributions").children(
          h.h2("My T3 Code contributions"),
          h.ul.class("t3-contributions").children(
            ...contributions.map(({ pr, text }) => h.li.children(
              h.a.attrs({ href: `https://github.com/pingdotgg/t3code/pull/${pr}`, "aria-label": `T3 Code pull request ${pr}`, ...external }).children(`#${pr}`),
              h.span(text)
            ))
          ),
          h.a.attrs({ href: mergedPrs, ...external }).children("All my merged pull requests on GitHub ↗"),
          h.p("Building a tool for this workflow? ", h.a.attr("href", "/sponsorship").children("Sponsor a developer walkthrough."))
        ),
        h.section.class("t3-section").attr("id", "setup").children(
          h.h2("How to set up T3 Code"),
          h.p.class("t3-section-intro").children(
            "This takes about five minutes if you already use Claude Code or Codex. T3 Code runs on macOS, Windows and Linux, with apps for iOS and Android. The ",
            h.a.attrs({ href: "https://t3.codes/docs/install", ...external }).children("official install guide"),
            " covers nightly builds, WSL, NixOS and every supported agent."
          ),
          h.ol.class("t3-steps").children(
            ...setupSteps.map((step) =>
              h.li.class("t3-step").children(
                h.h3(step.title),
                h.p(step.text),
                ...(step.commands ? [commandList(h, step.commands)] : [])
              )
            )
          )
        ),
        h.section.class("t3-section").attr("id", "commands").children(
          h.h2("Everyday t3 commands"),
          h.p.class("t3-section-intro").children(
            "The t3 command comes with the CLI install, and the desktop app can add it to your PATH from Settings → About. I checked these commands against the T3 Code docs on ",
            h.time.attr("datetime", checkedOn.iso).children(checkedOn.label),
            "."
          ),
          commandList(h, cliCommands)
        ),
        h.section.class("t3-section").attr("id", "fixes").children(
          h.h2("Fixes for common T3 Code problems"),
          h.div.class("t3-fixes").children(
            ...fixes.map((fix) =>
              h.div.class("t3-fix").children(
                h.h3(fix.problem),
                h.p(fix.answer),
                ...(fix.commands ? [commandList(h, fix.commands)] : [])
              )
            )
          ),
          h.p.class("t3-section-intro").children(
            "Still stuck? The ",
            h.a.attrs({ href: "https://t3.codes/docs/faq", ...external }).children("official FAQ"),
            " and the ",
            h.a.attrs({ href: "https://discord.gg/jn4EGJjrvv", ...external }).children("T3 Code Discord"),
            " are the next places to look."
          )
        ),
        h.section.class("t3-section").attr("id", "videos").children(
          h.h2("T3 Code video guides"),
          h.p.class("t3-section-intro").children(
            "More T3 Code walkthroughs and conversations from ",
            h.a.attrs({ href: "https://www.youtube.com/@MattFeroz", ...external }).children("my channel"),
            ", with what it covers and links straight to each part. T3 Code moves fast, so menus in older videos may have moved."
          ),
          ...groups.flatMap((group) => [
            h.h3.class("t3-group-title").children(group.heading),
            h.p.class("t3-group-intro").children(group.intro),
            h.div.class("t3-videos").children(
              ...videos.filter((video) => video.kind === group.kind).map((video) => videoCard(h, video))
            )
          ])
        ),
        h.section.class("t3-section").attr("id", "faq").children(
          h.h2("T3 Code FAQ"),
          h.div.class("t3-fixes").children(
            ...faqs.map((faq) => h.div.class("t3-fix").children(h.h3(faq.question), h.p(faq.answer)))
          )
        )
      ),
      SiteFooter(h)
    )
})
