import type { Article } from "./types.ts"

export const t3CodeFeaturesTierList: Article = {
  slug: "t3-code-features-tier-list",
  title: "T3 Code Features Ranked by a Maintainer, From S Tier to D Tier",
  description:
    "I maintain T3 Code. Here's how I rank its core features, from multi-agent orchestration and T3 Connect to dictation, usage tracking and PR review.",
  summary:
    "T3 Code is an open source app that runs coding agents like Claude Code and Codex from one interface, on any of your machines. As one of its maintainers, I rank multi-agent orchestration, the usage dashboard, models across harnesses and T3 Connect as S tier. Built-in PR and diff review comes close behind, while Linear and Jira support, queueing and Edit from here still trail.",
  published: "2026-12-09",
  video: {
    id: "3BlbClxHS5Y",
    title: "T3 Code is getting out of hand",
    uploaded: "2026-12-02",
    durationSeconds: 1708
  },
  takeaways: [
    "Multi-agent orchestration is the main reason to use T3 Code. One chat can drive Claude, Codex and other providers, so you use every subscription you pay for.",
    "T3 Connect links your machines so you can run agents on any of them, including from the iOS and Android app. Free accounts can link three machines.",
    "The usage dashboard shows tokens, cost and limits across all your subscriptions and machines in one place.",
    "You can run models inside different harnesses, but be careful. Some people have been banned for using certain models in other harnesses.",
    "Built-in GitHub PR and diff review has me visiting GitHub less. Linear and Jira support still needs work.",
    "Local dictation is well built, though I still prefer one dictation tool for the whole OS.",
    "Steering an agent mid-task is handy. Queueing and Edit from here rank lower because other harnesses do the same thing."
  ],
  sections: [
    {
      heading: "What is the T3 Code iceberg?",
      at: 0,
      blocks: [
        "I'm a maintainer of [T3 Code](https://github.com/pingdotgg/t3code). We get hundreds, sometimes thousands, of PRs and issues a week, and features ship every day. The hard part is letting people know those features exist.",
        "So I built an iceberg. It lists what T3 Code can do, from the features everyone knows down to ones almost nobody has found. Some of them surprised even me. This is part one, the surface level. I rate each feature from S tier to F tier, plus a question mark tier for things I can't place. T3 Code changes constantly, so expect some of this to date quickly.",
        "Here's where the surface-level features landed.",
        {
          list: [
            "Multi-agent orchestration, S tier",
            "Usage and limits dashboard, S tier",
            "Models across 11+ harnesses, S tier",
            "T3 Connect, S tier",
            "PRs and diffs, A or S tier (I first gave PRs, diffs, Linear and Jira a C)",
            "Local dictation, A tier",
            "Custom colors, B tier",
            "Built-in browser, B tier",
            "Referencing files, PRs and models, B tier",
            "Steering, B tier",
            "Queueing, D tier",
            "Edit from here, D tier"
          ]
        }
      ]
    },
    {
      heading: "How multi-agent orchestration works in T3 Code",
      at: 81,
      blocks: [
        "T3 Code lets you talk to multiple agents in one session. In the video, I used the built-in dictation to ask the model in my chat to spin up Claude on Opus 5.5 and build a website. The main agent delegated the job, and Opus picked it up with a prompt telling it to act as the implementation subagent. You watch both conversations in the same window.",
        "Open the provider settings and you can control Codex, Claude and other providers from one chat. That lets you use the full allowance of every AI subscription you have. You're not sitting on unburnt tokens at the end of the month. You can have Opus 5.5 orchestrate Haiku or Fable.",
        "I think T3 Code has the best multi-agent orchestration of any tool. It's S tier. If you use T3 Code for one reason, make it this."
      ]
    },
    {
      heading: "Custom themes and the built-in browser in T3 Code",
      at: 235,
      blocks: [
        "Go to Settings, then Appearance, and you'll find the themes. There's a black and white theme, a T3 Chat theme that will feel familiar if you've used T3 Chat, and green, blue, brown and purple themes. Midnight Orange is one I worked on to match my channel. You can go further with custom images and custom CSS, but that belongs further down the iceberg.",
        "Being able to make T3 Code look good is nice. It won't change how you use coding agents, so colors get a B.",
        "The built-in preview browser works like any other browser. Open the side panel, choose Browser and go anywhere. You can move the window around and work however you like, which helps a lot with dev work.",
        "The catch is passkeys. Apple hasn't approved T3 Code for that kind of verification yet, so signing in with a passkey, like the fingerprint prompt when you sign in with Google, gives you trouble. We're waiting on Apple. If I could use this browser as my main control plane, it would be S tier. As a plain browser, it's a B, maybe a C. It has some hidden features that I'll cover deeper in the iceberg."
      ]
    },
    {
      heading: "How to track AI coding usage and limits across subscriptions",
      at: 458,
      blocks: [
        "The usage dashboard shows how much work you've done over the past weeks or months. Click the button at the bottom, pick the environments you care about, and you see conversations and token use from all your machines.",
        "When I recorded, I had 5% of my Claude session left and 49% of my weekly limit. I had plenty of Codex left, which means I haven't been using it enough. The dashboard showed over $1,000 spent through Claude Code, and 8.41 billion tokens over 90 days. Opus 5.5 is one of the best models, and the breakdown shows I use it a ton.",
        "In the last 30 days, one Claude Code subscription, one Codex subscription and one Antigravity subscription came to around $2,000 of usage. As someone paying for those plans, it's good to see I'm getting my money's worth.",
        "This is one of the only apps that shows your usage across all your subscriptions. That makes it S tier."
      ]
    },
    {
      heading: "How to reference files, pull requests and models in a T3 Code prompt",
      at: 592,
      blocks: [
        "Type `@` and a file name to point the agent at a file. Type `#` and you can pick a pull request. In the video, I referenced the welcome page file and the PR I was working on for onboarding, so I didn't have to go find the link on GitHub.",
        "Click the PR chip to see the code. Command-click it to open the PR itself. Hover over it and you see who made the commit, the PR, whether it's open and which model worked on it.",
        "You can also mention a model, like `@Claude Opus 5.5`, and T3 Code uses it for the task.",
        "These are small quality of life features, and small features like this are what make a product good. I'm sure Codex and other tools can do some of this too. B tier."
      ]
    },
    {
      heading: "Does T3 Code have local dictation?",
      at: 762,
      blocks: [
        "Yes, and I pushed back on it at first. I already use a dictation app that works across my whole OS. If every app shipped its own dictation, you'd have to download a model and set it up in each one. Imagine a writing app like Scrivener needing its own dictation tool.",
        "Search for dictation in settings to set it up. You can pick and test your microphone and choose a local transcription model you download to your computer. It's not technically an LLM. It turns your audio into text.",
        "You can add dictionary terms, like \"T3 Code\", that everyone who dictates on that environment shares. Transcript cleanup sends your raw transcript to another model to format it. That's useful for bulleted lists or for dropping a part you told it to remove.",
        "I contributed to Handy, so it's cool to see its features built in here. It's well thought out and well built. I'd still rather have dictation at the OS level, so it gets an A."
      ]
    },
    {
      heading: "Can you use different models in different harnesses with T3 Code?",
      at: 953,
      blocks: [
        "Yes. If you hook a local LLM up to OpenCode and it shows in OpenCode's `/models`, it appears in T3 Code. Claude Code works the same way, so you could wire another lab's model into it. I don't recommend that one. People have been banned recently for using certain models in other harnesses, so watch out.",
        "In Settings, under Providers, you can add models or a separate provider to an agent like Codex. At a company I used to work at, we had an AI gateway. I set up Claude's config to use the gateway by default. Then I could use Claude Code alongside newer open models in one place and have agents pick those models when needed.",
        "You can do this in each CLI if you connect an AI gateway yourself. T3 Code puts all of it in one place. This overlaps with multi-agent orchestration, so it lands in S tier too."
      ]
    },
    {
      heading: "What is T3 Connect and how does it work?",
      at: 1102,
      blocks: [
        "T3 Connect links all your machines into one place. From one computer, you can start and run an agent on another. In the video, I switched from my MacBook to my desktop and asked what operating system I was on. The agent answered from my Windows 10 machine.",
        "Free accounts can connect three machines, and a paid plan raises that to 100. You don't have to be at your computer to do work.",
        "The T3 Code mobile app on Android and iOS only works because of T3 Connect. My phone can manage and run agents on all my machines.",
        "You can also bounce work between machines. Say I need to verify a change on Windows and on Mac. I can ask an agent on a Linux box to spawn one workflow on each machine and send back the results.",
        "Running agents on every machine from one place is the bread and butter of T3 Code. S tier, and it's completely changed the way I ship code."
      ]
    },
    {
      heading: "How T3 Code handles PRs, diffs, Linear and Jira",
      at: 1274,
      blocks: [
        "T3 Code connects to source control and issue tools like GitHub, GitLab, Linear and Jira. Most people use the GitHub pull requests and issues view, and it's great. PRs load inline. Videos play inline. I visit GitHub less and less now, which I like, because GitHub has had performance issues and isn't nice to scroll.",
        "Linear and Jira are the weak spot. I don't use them much, and they aren't built out as well as GitHub yet. I have PRs up to improve the Jira experience. Because I ranked all four together, I gave this a C, and I'm a biased maintainer who wanted to give it a B.",
        "By the end of the video I changed my mind. PRs and diffs alone are A or S tier. I can't leave them in C when I barely use GitHub anymore because of T3 Code. Linear and Jira still need to catch up."
      ]
    },
    {
      heading: "Steer vs queue in T3 Code, and Edit from here",
      at: 1447,
      blocks: [
        "Steering lets you interrupt an agent while it works. I asked for a full spec analysis of my machine without images, then sent \"wait, include Docker images\" mid-run. T3 Code didn't used to have this. You had to wait for the model to finish or stop the conversation. It's not a big feature, but it keeps agents on track. B tier.",
        "Queueing holds a follow-up until the agent finishes its current turn. Command+Enter sends the other option. You can also send a queued message right away, which interrupts the model with the new context. I'm also slower to interrupt now. Many models show cut-down reasoning traces that look like the model is doing the wrong thing when it's doing the right thing. Queueing is fine, but nothing special. D tier.",
        "Edit from here rewinds a long conversation to an earlier message so you can pick up from there. You can revert your files or keep your changes. It's useful for undoing work, but I'd rather tell the agent to make it better. Other harnesses have this too, so it's D tier.",
        "That's the surface of the iceberg. There's a lot more below it, and I'll keep going deeper in this series."
      ]
    }
  ],
  faqs: [
    {
      question: "What is T3 Code?",
      answer:
        "T3 Code is an open source app that runs coding agents like Claude Code and Codex in one interface. You can orchestrate several agents in one session, run them on any of your machines and check in from your phone. The source is on [GitHub](https://github.com/pingdotgg/t3code)."
    },
    {
      question: "What is the best feature in T3 Code?",
      answer:
        "Multi-agent orchestration. One chat can drive Claude, Codex and other providers, and one agent can delegate work to another. That lets you use the full allowance of every AI subscription you pay for."
    },
    {
      question: "What is T3 Connect?",
      answer:
        "T3 Connect links your computers so you can start and run agents on any of them from another machine or from the T3 Code mobile app. Free accounts can link three machines, and a paid plan raises the limit to 100."
    },
    {
      question: "What is the difference between steer and queue in T3 Code?",
      answer:
        "Steering sends your message into the agent's current turn, so you can correct it mid-task. Queueing holds the message until the agent finishes its turn. Command+Enter sends the option that isn't your default."
    },
    {
      question: "Can T3 Code track usage across AI subscriptions?",
      answer:
        "Yes. The usage dashboard shows tokens, costs and remaining limits across your subscriptions and machines. It covers agents like Claude Code, Codex and Antigravity over the past 24 hours up to 90 days."
    }
  ]
}
