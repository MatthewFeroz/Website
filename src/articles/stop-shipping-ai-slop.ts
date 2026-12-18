import type { Article } from "./types.ts"

export const stopShippingAiSlop: Article = {
  slug: "stop-shipping-ai-slop",
  title: "How to Stop Your AI Coding Agent From Shipping Slop",
  description:
    "A T3 Code maintainer's rules for AI-assisted pull requests. Use frontier models, decide what you want, get human feedback, and prove the change works.",
  summary:
    "AI agents ship slop when nobody gives them direction or makes them prove their work. As a maintainer of T3 Code, I review AI-written pull requests every day, and the good ones share a pattern. They come from a frontier model and a person who knew what they wanted, and they arrive with evidence that the change works for real users.",
  published: "2026-12-09",
  modified: "2026-12-18",
  video: {
    id: "QgnZksrabIs",
    title: "I Maintain T3 Code. Please Stop Shipping AI Slop.",
    uploaded: "2026-11-09",
    durationSeconds: 1243
  },
  takeaways: [
    "Write code other people will run with a frontier model. A $20 plan gets you the same model engineers at big tech companies use.",
    "Decide what you want before you open a PR, and keep each PR to one change.",
    "Get product feedback from real people. Agents tell you every idea is great.",
    "Give your agent written rules for PRs, like the pull request block in T3 Code's `AGENTS.md`.",
    "Make agents follow a PR through review and fix what the bots find.",
    "Prove the outcome with real data, screenshots or video instead of piling on mocked unit tests."
  ],
  sections: [
    {
      heading: "Why AI agents ship slop",
      at: 0,
      blocks: [
        "I help maintain [T3 Code](https://github.com/pingdotgg/t3code), one of the most popular open source repositories around, and I see slop at scale every day. Most of it isn't the model's fault. People don't set up their development environment so the agent can push a valuable PR, so it pushes whatever it can.",
        "These are the rules I use in [my T3 Code workflows](/t3-code) so a reviewer can trust what comes back."
      ]
    },
    {
      heading: "Use a frontier model for code people will run",
      at: 35,
      blocks: [
        "If you're contributing code that millions of people will use, write it with a frontier model. When someone sends me a PR written by an older or weaker open model, I want another model or another person to look at it before it goes anywhere.",
        "These models are cheap right now. The Opus 5.5 that an engineer at Amazon or Google uses is the same one you get for $20 a month. Anthropic, OpenAI and plenty of other companies also run programs that hand out free credits. I think even the $200 plans are a good deal, because you can get $10,000 to $20,000 worth of compute out of them.",
        "A frontier model won't cure slop on its own. They still produce it, just less often. I merge the most code when I'm on Opus 5.5 set to high."
      ]
    },
    {
      heading: "Know what you want before you open a PR",
      at: 163,
      blocks: [
        "This is the hardest step and the most important one. Software has endless branching paths, from the tech stack to how the UI looks. You don't need the full picture, but you need a sense of where the code is going and the decisiveness to act on it.",
        "Keep the PR focused on exactly what you want to change. Don't leave half-finished experiments behind in it. A focused PR is easy to revert or build on. With an unfocused one you end up blowing away a whole branch when you could have kept half of it.",
        "That intuition comes from shipping a lot of software and thinking hard about what a product should look like. It also comes from the next point."
      ]
    },
    {
      heading: "Get feedback from real people, not agents",
      at: 278,
      blocks: [
        "Agents love telling you you're right. The word for that is sycophancy, and it leads you to make decisions that aren't really yours. The agent says it's a great idea, your brain agrees, and you ship something nobody validated.",
        "An agent only knows how products were built in the past. It's good at replicating that, but it has no foresight. No agent would have proposed a tool that connects to different harnesses and different machines the way T3 Code does. Left alone, it's more likely to suggest a giant PR for a feature nobody asked for.",
        "When I let an agent merge PRs and make fixes on its own, my projects fail. The ones that take off are the ones I put in front of people and get their feedback on.",
        "So say no more often. Experiment, but don't accept the agent's first idea. Treat the agent as a projection of yourself. Use it to multiply your own judgment, and don't hand that judgment over."
      ]
    },
    {
      heading: "Give your agent structure",
      at: 562,
      blocks: [
        "There are a hundred videos on skills, workflows and harnesses. The bigger point is that your agent needs to know why it's doing the task. Give it the tools and context to finish that task as easily as possible. How it formats its replies matters much less.",
        "The pull request block in T3 Code's `AGENTS.md` is some of the most valuable text in the whole repo. If you copy one thing into your own repositories, copy something like it."
      ]
    },
    {
      heading: "Make every PR easy to review",
      at: 610,
      blocks: [
        "The currency of software engineering has changed. I don't have time to read every line of code, but I do have time to read your PR description and see what you were trying to fix. Our rules ask for these things.",
        {
          list: [
            "A conventional commit title in plain language, like `fix(web): new threads no longer spike CPU`. Hundreds of PRs ignore this, and it makes them hard to understand.",
            "A body that states the problem in a sentence or two, then how you fixed it, ending with the model and harness that did the work. That record shows you which models perform best in your repo.",
            "Before and after images for UI changes, and a short video for anything involving motion or timing. Upload the evidence to GitHub instead of committing it.",
            "One request, one PR."
          ]
        },
        "The screenshot rule is the one I care about most. I've pulled down so many branches just to see what a UI change looks like. A frontier model can recreate the dev environment, run your change and capture it. That's not a big ask, and it takes a lot of stress off reviewers."
      ]
    },
    {
      heading: "Follow the PR through review",
      at: 798,
      blocks: [
        "We rarely ship T3 Code with one agent going back and forth with one person. We run several agents at once. Each one opens its PR, reads the feedback from the review bots watching the repo, fixes real problems and repeats until the checks pass. I wrote up the full process in [my article on PRs](https://x.com/matt_feroz/status/2117514615886098689).",
        "If you can solve a problem by spending more tokens and you know the outcome is valuable, spend the tokens. Verifying that something truly works is worth it. Our babysitting rules also tell the agent to stay quiet when nothing is new and to stop once the bots are green on the latest commit."
      ]
    },
    {
      heading: "Verify the real outcome",
      at: 979,
      blocks: [
        "I think the era of the unit test is mostly over. Unit tests usually check mocked data passing between two functions, and that's not how software fails. I don't want to know that the code is right. I want to know the outcome is right. That means hitting real APIs, running a live server and measuring actual numbers like latency.",
        "Take [my fix for the Cite button](https://github.com/pingdotgg/t3code/pull/33221). Drag across some text in an assistant reply and Cite appeared right away. Double-click a word and you had to wait. A screenshot taken a second later would look right in both cases.",
        "The toolbar had a [500-millisecond timer](https://github.com/pingdotgg/t3code/blob/a9447cedbdfe8690303cc29aa298e801d753abfb/apps/web/src/lib/selectionActions.ts#L3) to see if you’d click a third time. I let it show up immediately below the selection, out of the way of that third click.",
        "Here’s how to review a change like this. Record a drag and a double-click on the same reply before and after the fix. Play both at normal speed. Then triple-click and check that the selection still expands. A faster button that steals your third click is a new bug."
      ]
    },
    {
      heading: "Measure performance with real data",
      at: 1048,
      blocks: [
        "A good example is a PR from Dara, a T3 Code contributor, that stopped cached PR lookups from starting git processes. He tested background PR polling on Windows for 10 minutes against a dev server seeded from a real install with 60 threads, alternating runs of main and his branch.",
        "The result read like a lab report. CPU use dropped 59%, and the server started 67% fewer processes. I understood the whole change from that data before I looked at a single file. Every agent PR should be able to do that."
      ]
    },
    {
      heading: "Keep integration tests that catch regressions",
      at: 1167,
      blocks: [
        "Dara's PR didn't add unit tests. It added integration-style tests that exercise how polling actually works against GitHub. That's the kind of test worth keeping. A test earns its place by catching regressions, so if performance degrades later, something flags it.",
        "Making software better shouldn't mean adding hundreds of unit tests and verifying your work ten times over. Get real data, have an agent iterate until it holds up, and show your evidence in the PR."
      ]
    }
  ],
  faqs: [
    {
      question: "What is AI slop in pull requests?",
      answer:
        "AI slop is agent-written code that nobody directed or verified. It tends to be unfocused, hard to review and missing proof that it works. Maintainers end up pulling the branch down and testing it themselves."
    },
    {
      question: "Which model should I use for open source contributions?",
      answer:
        "Use a frontier model for code other people will run. I merge the most code with Opus 5.5 on high. If a PR comes from an older or weaker model, have another model or person review it first."
    },
    {
      question: "Should AI agents write unit tests?",
      answer:
        "Not by default. Unit tests built on mocked data rarely prove the real outcome. Prefer measurements from a real environment, plus integration tests that catch regressions."
    },
    {
      question: "What should an AI-written PR description include?",
      answer:
        "A plain-language conventional commit title, the problem in a sentence or two, how you fixed it, the proof it works and the model and harness that did the work. UI changes need before and after images, and motion needs a short video."
    }
  ]
}
