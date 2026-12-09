import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { SiteFooter } from "../../components/Footer.ts"
import { Navbar } from "../../components/Navbar.ts"
import { SITE_URL } from "../../lib/site.ts"
import pageCss from "../../styles/pages/t3-code.css?url"
import {
  checkedOn,
  cliCommands,
  type Command,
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
  youtubeUrl
} from "./content.ts"

// /t3-code: a written T3 Code setup guide, fixes, and a companion for every
// T3 Code video on the channel. Everything renders into the prerendered HTML,
// so search engines and AI answers can read it without running scripts.

const PAGE_URL = `${SITE_URL}/t3-code`
const TITLE = "T3 Code Tutorials: Setup, Fixes and Video Guides | Matt Feroz"
const DESCRIPTION =
  "T3 Code tutorials from a T3 Code maintainer. Install and set up T3 Code with Claude Code or Codex, fix common problems, and follow written guides to every video."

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

const personRef = { "@id": `${SITE_URL}/#person` }

const structuredData = HtmlHead.jsonLd({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Matt Feroz",
      url: `${SITE_URL}/`,
      sameAs: ["https://www.youtube.com/@MattFeroz", "https://github.com/MatthewFeroz"]
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${PAGE_URL}#t3-code`,
      name: "T3 Code",
      url: "https://t3.codes",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Windows, Linux, iOS, Android",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
    },
    {
      "@type": "TechArticle",
      "@id": `${PAGE_URL}#guide`,
      headline: "T3 Code Tutorials: Setup, Fixes and Video Guides",
      description: DESCRIPTION,
      url: PAGE_URL,
      mainEntityOfPage: PAGE_URL,
      dateModified: checkedOn.iso,
      author: personRef,
      about: { "@id": `${PAGE_URL}#t3-code` }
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
      ...(video.note ? [h.p.class("t3-note").children(video.note)] : [])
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
    HtmlHead.meta({ property: "og:title", content: "T3 Code Tutorials: Setup, Fixes and Video Guides" }),
    HtmlHead.meta({ property: "og:description", content: DESCRIPTION }),
    HtmlHead.meta({ property: "og:type", content: "article" }),
    HtmlHead.meta({ property: "og:url", content: PAGE_URL }),
    HtmlHead.meta({ property: "og:image", content: thumbnailUrl(videos[0]!.id) }),
    HtmlHead.meta({ name: "twitter:card", content: "summary_large_image" }),
    structuredData,
    HtmlHead.link({ rel: "stylesheet", href: pageCss })
  ],
  view: (h) =>
    h.div.class("page").children(
      Navbar(h, { props: {} }),
      h.main.class("t3").children(
        h.header.class("t3-hero").children(
          h.span.class("legal-kicker").children("T3 Code tutorials"),
          h.h1.class("t3-title").children("T3 Code Tutorials"),
          h.p.class("t3-lead").children(
            "I help maintain ",
            h.a.attrs({ href: "https://t3.codes", ...external }).children("T3 Code"),
            ", the free, open-source app for running Claude Code, Codex and other coding agents from one place. This page has the setup guide I'd give a friend, fixes for the problems people hit most, and a written guide to every T3 Code video I've made."
          ),
          h.p.class("t3-proof").children(
            "Maintainer, ",
            h.a.attrs({ href: mergedPrs.href, ...external }).children(`${mergedPrs.count} merged PRs`),
            ". Commands checked against the T3 Code docs on ",
            h.time.attr("datetime", checkedOn.iso).children(checkedOn.label),
            "."
          ),
          h.nav.class("t3-toc").attr("aria-label", "On this page").children(
            h.a.attr("href", "#setup").children("Setup"),
            h.a.attr("href", "#commands").children("Commands"),
            h.a.attr("href", "#fixes").children("Fixes"),
            h.a.attr("href", "#videos").children("Videos"),
            h.a.attr("href", "#faq").children("FAQ")
          )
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
            "The t3 command comes with the CLI install, and the desktop app can add it to your PATH from Settings → About."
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
            "Every T3 Code video on ",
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
