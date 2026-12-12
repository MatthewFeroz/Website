// Everything the /t3-code page says. The setup guide and fixes follow the
// official T3 Code docs (t3.codes/docs, built from docs/user in pingdotgg/t3code); the
// video notes follow each video's captions. Re-check both when T3 Code ships
// big changes, and bump `checkedOn`.

import { stopShippingAiSlop } from "../../articles/stop-shipping-ai-slop.ts"
import { t3CodeNewFeatures } from "../../articles/t3-code-new-features.ts"
import { t3CodeOrchestratorV2 } from "../../articles/t3-code-orchestrator-v2.ts"

export const checkedOn = { iso: "2026-12-07", label: "December 7, 2026" }

export const mergedPrs = "https://github.com/pingdotgg/t3code/pulls?q=is%3Apr+author%3AMatthewFeroz+is%3Amerged"

export const workflows = [
  {
    id: "agent-handoff",
    title: "Switch from Claude Code to Codex mid-thread",
    text: "In T3 Code, I switch agents in the model picker below the message box. I was working through my OBS settings with Claude when I needed a browser. I switched to Codex and asked it to open a YouTube channel. The whole conversation came with me.",
    article: t3CodeOrchestratorV2,
    link: "How I hand off context",
    at: 116
  },
  {
    id: "phone",
    title: "Run T3 Code from my phone",
    text: "I run T3 Code on a Linux server that stays on. In this demo I closed my laptop, opened the same thread on my phone and asked the agent to build a site for my viewers. I could put my phone away while the agent kept working on the server.",
    article: t3CodeNewFeatures,
    link: "My remote setup",
    at: 137
  },
  {
    id: "pr-review",
    title: "Review an AI-written pull request",
    text: "I used to check out entire branches just to see what a button looked like. Now I ask for before and after screenshots on UI changes. For a timing bug like the delay on T3 Code's Cite button, I want a recording so I can see the wait.",
    article: stopShippingAiSlop,
    link: "My pull request checklist",
    at: 610
  }
]

export const contributions = [
  { pr: 53235, text: "I added a two-click approval right in the pull request header." },
  { pr: 33221, text: "I made the Cite button appear as quickly after a double-click as after a drag." },
  { pr: 11506, text: "I built mobile widgets that show usage across pooled subscriptions." }
]

// A command line, shown in a code block.
export interface Command {
  readonly label: string
  readonly code: string
}

export interface SetupStep {
  readonly title: string
  readonly text: string
  readonly commands?: ReadonlyArray<Command>
}

export const setupSteps: ReadonlyArray<SetupStep> = [
  {
    title: "Install a coding agent and sign in",
    text:
      "T3 Code doesn't come with a model. It drives the agents you already have, so install at least one on the machine where your code lives and sign in there. Claude Code and Codex are the most common. OpenCode, Grok Build, Antigravity, Kiro, Pi and any ACP agent work too.",
    commands: [
      { label: "Claude Code", code: "claude auth login" },
      { label: "Codex", code: "codex login" }
    ]
  },
  {
    title: "Install T3 Code",
    text:
      "Get the desktop app from t3.codes/download, or use a package manager. If you'd rather run it from a terminal or on a server, install the t3 command instead. You can also try it once with npx, which needs Node.js.",
    commands: [
      { label: "macOS", code: "brew install --cask t3-code" },
      { label: "Windows", code: "winget install T3Tools.T3Code" },
      { label: "Arch Linux", code: "yay -S t3code-bin" },
      { label: "t3 command, macOS and Linux", code: "curl -fsSL https://t3.codes/install.sh | sh" },
      { label: "t3 command, Windows PowerShell", code: "irm https://t3.codes/install.ps1 | iex" },
      { label: "Try it without installing", code: "npx t3@latest" }
    ]
  },
  {
    title: "Start it and open a project",
    text:
      "Open the desktop app, or run t3 to start the server and open the web app. Pass a folder to open it as a project. Then start a thread, pick an agent and model under the composer, and send your first prompt.",
    commands: [
      { label: "Start and open the web app", code: "t3" },
      { label: "Start with a project", code: "t3 ./my-project" }
    ]
  },
  {
    title: "Choose how much the agent can do alone",
    text:
      "New threads start in Full access unless a project or your admin says otherwise, so the agent runs commands and edits files without asking. Switch to Supervised to approve commands and file changes yourself, though some read-only actions still go through, or Auto to let the agent's own review decide. Change it per thread with Cmd+Shift+A (Ctrl+Shift+A on Windows and Linux), and set the default in Settings → Threads."
  },
  {
    title: "Connect your phone",
    text:
      "Install the iOS or Android app. On the computer running your agents, turn on T3 Connect in Settings → Sharing & access, or run t3 up on a server. Sign in to the same account on your phone. The phone is a remote, so the computer has to stay on.",
    commands: [{ label: "Set up remote access on a server", code: "t3 up" }]
  }
]

export const cliCommands: ReadonlyArray<Command> = [
  { label: "Start the server and open the web app", code: "t3" },
  { label: "Start the server without a browser", code: "t3 serve" },
  { label: "Set up remote access", code: "t3 up" },
  { label: "Run in the background", code: "t3 service install" },
  { label: "Update", code: "t3 update" },
  { label: "Reclaim database space", code: "t3 doctor" },
  { label: "List every command", code: "t3 --help" }
]

export interface Fix {
  readonly problem: string
  readonly answer: string
  readonly commands?: ReadonlyArray<Command>
}

export const fixes: ReadonlyArray<Fix> = [
  {
    problem: "My agent doesn't show up in T3 Code",
    answer:
      "The agent's CLI usually isn't installed, isn't signed in, or isn't on the PATH of the machine running the T3 Code server. Version managers cause most PATH problems. Sign in on that machine, then set Binary path for the agent in Settings → Providers if it still doesn't appear."
  },
  {
    problem: "t3 says a server is already running",
    answer: "Connect to the one that's running with t3 pair, or start a second one with its own --base-dir.",
    commands: [{ label: "Pair with the running server", code: "t3 pair" }]
  },
  {
    problem: "A working agent times out during the provider check",
    answer:
      "Give the check more time. Set the probe timeout for that agent in the server's environment, in milliseconds, and restart. Each agent has its own variable, such as T3CODE_CODEX_PROBE_TIMEOUT_MS for Codex. Here's Claude with a 60-second timeout.",
    commands: [
      { label: "macOS and Linux", code: "T3CODE_CLAUDE_PROBE_TIMEOUT_MS=60000 t3 serve" },
      { label: "Windows PowerShell", code: "$env:T3CODE_CLAUDE_PROBE_TIMEOUT_MS = \"60000\"; t3 serve" }
    ]
  },
  {
    problem: "The app says my server or agent is out of date",
    answer:
      "Click Update at the bottom of the sidebar. It updates outdated agents, servers and the desktop app in one go. If you installed the t3 command on a server, run t3 update there. If you started it with npx, stop it and start it again with npx t3@latest and the same flags as before. AUR and Nix installs update through the package manager.",
    commands: [{ label: "Installed t3 command", code: "t3 update" }]
  },
  {
    problem: "T3 Connect keeps disconnecting",
    answer:
      "Open Settings → Environments, pick the machine and choose Details. The first check that failed names the cause. On the host itself, t3 connect status shows the same thing. Tailscale works as a direct fallback.",
    commands: [{ label: "On the host", code: "t3 connect status" }]
  },
  {
    problem: "My Claude limit drains faster than in Claude Code",
    answer:
      "That was fixed in v0.1.7. Claude in T3 Code now uses your 5-hour limit at the same rate as Claude Code. If you still see it, update T3 Code on the machine running your agents, not only on the device you're typing on."
  },
  {
    problem: "There's no t3 command on my Intel Mac",
    answer: "There's no standalone t3 binary for Intel Macs. Use the desktop app, which works there."
  },
  {
    problem: "Worktrees are filling up my disk",
    answer: "Turn on automatic cleanup, or click Delete now, in Settings → Worktrees → Cleanup."
  }
]

export interface Faq {
  readonly question: string
  readonly answer: string
}

export const faqs: ReadonlyArray<Faq> = [
  {
    question: "What is T3 Code?",
    answer:
      "T3 Code is a free, open-source app for running coding agents like Claude Code and Codex from one place. It runs the agents on your machine with your own subscriptions, and you control them from the desktop app, the web or your phone. Theo Browne's team at T3 Tools makes it, and the source is MIT licensed."
  },
  {
    question: "When do you switch agents instead of starting a subagent?",
    answer:
      "I switch agents in T3 Code when I want another agent to continue the same conversation. I use a subagent when I can give it a separate job, like reviewing the backend while I keep working in the main thread."
  },
  {
    question: "Does my laptop need to stay open to use T3 Code on my phone?",
    answer:
      "The machine running the agent needs to stay awake and online. If that's your laptop, make sure closing the lid won't put it to sleep. I run my agents on a Linux server so I can close my laptop and pick up the thread on my phone."
  },
  {
    question: "Is T3 Code free?",
    answer:
      "Yes. You pay for your own agents, like a Claude or ChatGPT plan. T3 Connect is free for up to 3 host machines per account, and phones and browsers don't count toward that."
  },
  {
    question: "Can I use my Claude Code subscription with T3 Code?",
    answer:
      "Yes. T3 Code drives the Claude Code you're already signed in to, and it stays within the terms of service for Claude Code and Codex."
  },
  {
    question: "Does my code go through T3's servers?",
    answer:
      "No. Prompts and code go straight from your machine to the agent's provider. T3 Connect coordinates the link between your devices without proxying your sessions."
  }
]

export type VideoKind = "walkthrough" | "conversation"

export interface Moment {
  // Seconds into the video.
  readonly at: number
  readonly text: string
}

export interface Video {
  readonly id: string
  readonly title: string
  readonly kind: VideoKind
  // Publish time from YouTube, in UTC.
  readonly published: { readonly iso: string; readonly label: string }
  readonly seconds: number
  readonly summary: string
  readonly moments: ReadonlyArray<Moment>
  readonly tryIt?: { readonly heading: string; readonly steps: ReadonlyArray<string> }
  readonly note?: string
}

// Walkthroughs first, newest first within each kind.
export const videos: ReadonlyArray<Video> = [
  {
    id: "3BlbClxHS5Y",
    title: "T3 Code is getting out of hand",
    kind: "walkthrough",
    published: { iso: "2026-12-02T07:46:54Z", label: "Dec 2, 2026" },
    seconds: 1708,
    summary:
      "Part 1 of my T3 Code iceberg series. I rank the features most people touch first, from S tier down to D tier, and show each one working.",
    moments: [
      { at: 98, text: "Multi-agent orchestration. One session starts Claude subagents so every subscription gets used. S tier." },
      { at: 237, text: "Themes and custom colors in Settings → Appearance. B tier." },
      { at: 316, text: "The built-in browser, opened from the side panel. B tier." },
      { at: 458, text: "The usage dashboard, with session and weekly limits, tokens and cost for each machine. S tier." },
      { at: 592, text: "References. Type @ for a file or a model and # for a pull request. B tier." },
      { at: 762, text: "Local dictation with a shared dictionary. A tier." },
      { at: 1102, text: "T3 Connect, for driving your other machines and the phone app. S tier." },
      { at: 1448, text: "Steering versus queueing follow-ups, and Edit from here. D tier." }
    ],
    tryIt: {
      heading: "Try it",
      steps: [
        "Type @ in the composer to reference a file, or a model like @opus. A model reference tells the agent which model to hand work to, and the thread keeps its own model.",
        "Type # to pick one of your pull requests. Cmd-click the reference to open the PR.",
        "Open Usage from the sidebar, or press Cmd+U (Ctrl+U on Windows and Linux).",
        "Choose where audio goes in Settings → Voice → Transcribe with, then press Cmd+Shift+D (Ctrl+Shift+D on Windows and Linux) to dictate.",
        "Choose whether follow-ups queue or steer by default in Settings → Chat → Follow-up behavior."
      ]
    },
    note:
      "When I recorded this, passkey sign-in didn't work inside the built-in browser because Apple hadn't approved T3 Code yet, and the Linear and Jira integrations were still early."
  },
  {
    id: "D1E44MRofVg",
    title: "T3 Code V2 changes EVERYTHING",
    kind: "walkthrough",
    published: { iso: "2026-10-09T18:35:23Z", label: "Oct 9, 2026" },
    seconds: 1219,
    summary:
      "A walkthrough of Orchestrator V2. I hand a thread from one agent to another, add providers, have Claude spawn Codex subagents, and set agents to wake up when something changes.",
    moments: [
      { at: 20, text: "Handoff moves a conversation to another agent, like Claude Code to Codex, and keeps the context." },
      { at: 116, text: "Demo. I switch a thread to Codex for computer use, because Opus wasn't good at it." },
      { at: 246, text: "Settings → Providers, with lots of agents connected at once." },
      { at: 379, text: "Picking models by price and performance." },
      { at: 488, text: "Claude spawning Codex subagents. Each one gets a thread you can open and type into." },
      { at: 861, text: "Agents that wake up when a thread or PR changes, and threads that restart once your usage resets." },
      { at: 956, text: "History that survives reconnects and restarts." }
    ],
    tryIt: {
      heading: "Try it",
      steps: [
        "To hand off, open the model picker under the composer, choose another agent and model, and keep typing in the same thread.",
        "To get subagents, ask for them. I typed \"spawn three Codex sub-agents to take a look at the back end of this project\".",
        "Type @ and a model name, like @opus, to say which model a subagent should use without changing the thread's own model.",
        "Run your agents on a machine that stays on. Laptops sleep and drop Wi-Fi."
      ]
    }
  },
  {
    id: "TGEtkQCvnM8",
    title: "Theo's Codex clone is still good?",
    kind: "walkthrough",
    published: { iso: "2026-09-01T19:14:23Z", label: "Sep 1, 2026" },
    seconds: 655,
    summary:
      "A follow-up a month after my first T3 Code video. I cover themes, running a remote server from my phone, the in-app browser, the pull request view and the Usage tab.",
    moments: [
      { at: 59, text: "New themes, plus font and keybinding settings." },
      { at: 137, text: "Connecting to a remote environment on my VPS, then prompting it from my phone." },
      { at: 240, text: "Pinned threads." },
      { at: 298, text: "The in-app browser. Click an element and describe a change, draw on the page, take screenshots and record the screen." },
      { at: 375, text: "The pull request view, with a timeline and a diff viewer inside the app." },
      { at: 530, text: "The Usage tab, by provider, from the last 24 hours up to 90 days." }
    ],
    tryIt: {
      heading: "Fixes from this video",
      steps: [
        "If the app says a remote server needs an update, open Settings → Environments. Servers running as a background service or in the desktop app get an Update server button. For one you installed by hand, update it on that machine the way you installed it.",
        "Browser annotations only reach the agent once you send the message.",
        "Before you contribute, read CONTRIBUTING.md in the T3 Code repo."
      ]
    }
  },
  {
    id: "TsE7IGgCrTY",
    title: "Theo's Codex clone is actually good??",
    kind: "walkthrough",
    published: { iso: "2026-08-02T18:15:15Z", label: "Aug 2, 2026" },
    seconds: 953,
    summary:
      "My first T3 Code video. A tour of the sidebar, the panels and the composer settings, ending with three agents working at once across my laptop and a VPS.",
    moments: [
      { at: 7, text: "What T3 Code is. One open-source app for the coding agents you already pay for." },
      { at: 100, text: "Threads instead of folders. Finished chats settle to the bottom of the sidebar." },
      { at: 206, text: "Nightly versus Stable. Stable is the safer default." },
      { at: 295, text: "The built-in terminal, and the side panel with a browser and your workspace files." },
      { at: 331, text: "Committing, pushing and opening a pull request without leaving the app." },
      { at: 607, text: "Coding on a VPS through T3 Connect, with Tailscale as the other option." },
      { at: 687, text: "Three jobs at once, one on the server and two on my Mac." }
    ],
    tryIt: {
      heading: "Try it",
      steps: [
        "Set the permission mode, reasoning level and plan mode under the composer before you send.",
        "Switch between Stable and Nightly in Settings → About → Update track.",
        "To code on a VPS, run t3 up on it and sign in to the same T3 Connect account everywhere."
      ]
    },
    note: "In the video I guess at the command for running T3 Code in a browser. The real one is npx t3@latest."
  },
  {
    id: "QgnZksrabIs",
    title: "I Maintain T3 Code. Please Stop Shipping AI Slop.",
    kind: "conversation",
    published: { iso: "2026-11-09T04:19:00Z", label: "Nov 9, 2026" },
    seconds: 1244,
    summary:
      "What I look for as a maintainer when an agent wrote your pull request, and the rules in T3 Code's AGENTS.md that keep PRs mergeable.",
    moments: [
      { at: 43, text: "Use a frontier model. If an older model wrote the PR, have a different model review it." },
      { at: 163, text: "Know what you want before you open a PR, and keep it focused." },
      { at: 278, text: "Get feedback from people, not agents. Agents tend to agree with you." },
      { at: 562, text: "Give agents structure with skills that say what the task is for." },
      { at: 615, text: "Reading the PR rules in T3 Code's AGENTS.md." },
      { at: 979, text: "Check real outcomes against real APIs and live servers, not unit tests on mocked data." }
    ],
    tryIt: {
      heading: "PR checklist from this video",
      steps: [
        "Write the title as a plain conventional commit, like \"fix(web): new threads no longer spike CPU\".",
        "Open the body with the problem in a sentence or two, then the fix, then the model and harness that did the work.",
        "Add before and after images for UI changes, and a short video for anything that moves.",
        "Keep it to one change per PR.",
        "Have your agent answer the review bots until checks pass on the latest commit."
      ]
    }
  },
  {
    id: "vMFIegBs9iE",
    title: "This Guy Is Secretly Carrying T3 Code",
    kind: "conversation",
    published: { iso: "2026-11-18T06:44:54Z", label: "Nov 18, 2026" },
    seconds: 2926,
    summary:
      "An interview with Wout, a contributor from Belgium who built the themes system and the Pi integration.",
    moments: [
      { at: 9, text: "Wout runs applications for a hospital group in Brussels and found T3 Code through Theo's channel." },
      { at: 223, text: "His favorite contribution is themes. The Pi integration is the one people use most." },
      { at: 325, text: "His workflow. One agent plans with him and hands work to subagents, then other models verify and review it." },
      { at: 580, text: "Cheaper models are fine if you give them less autonomy." },
      { at: 829, text: "Getting PRs accepted under the stricter rules. Start from a bug you hit, file the issue, then open the PR." },
      { at: 1527, text: "Starting on a fork, then moving features upstream." },
      { at: 2717, text: "You don't have to write code to help. Issues and discussions count." }
    ]
  },
  {
    id: "3kGtWvHJB0s",
    title: "Why T3 Code is suddenly everywhere",
    kind: "conversation",
    published: { iso: "2026-11-09T14:00:35Z", label: "Nov 9, 2026" },
    seconds: 1377,
    summary:
      "Dara and I go through what shipped after V2. Agents that work across machines, shared threads, and GitHub inside the app.",
    moments: [
      { at: 0, text: "T3 Code had just passed 700k users." },
      { at: 37, text: "Cross-machine orchestration. Agents start and message threads on your other computers." },
      { at: 84, text: "Sharing a single thread with someone outside your machine." },
      { at: 327, text: "The sidebar, and delegating between harnesses." },
      { at: 549, text: "The pull request window with filters, on desktop and mobile." },
      { at: 705, text: "Dara's morning automation that turns user comments into verified PRs." },
      { at: 1017, text: "Security. Stolen API keys and social engineering aimed at maintainers." }
    ],
    tryIt: {
      heading: "Try it",
      steps: [
        "To let agents work across machines, turn on Settings → Labs → Linked environments on both, then link them from Settings → Environments.",
        "To let someone into one thread, link the host to T3 Connect, turn on Settings → Labs → Guest links there, and share that thread. The host has to stay online while they use it."
      ]
    }
  },
  {
    id: "3X1SO0SFdOY",
    title: "How we accidentally became T3 Code maintainers",
    kind: "conversation",
    published: { iso: "2026-10-14T07:47:14Z", label: "Oct 14, 2026" },
    seconds: 1748,
    summary:
      "Dara and I talk about how we went from filing bugs to maintaining T3 Code, and how we write PRs that get merged.",
    moments: [
      { at: 23, text: "Dara found T3 Code through Theo's streams and started out reporting bugs." },
      { at: 137, text: "Git ran much slower on Windows than on Mac or Linux, and Dara was benchmarking why." },
      { at: 284, text: "How Dara decides whether a fix is worth a PR." },
      { at: 420, text: "A PR description should make sense in about 10 seconds. Screenshots for UI, charts for performance." },
      { at: 620, text: "Keep PRs focused. Only a handful of people can merge." },
      { at: 701, text: "Review bots can be confidently wrong, so treat their comments as suggestions." },
      { at: 1100, text: "How I went from DMing Theo bugs to contributor." }
    ],
    tryIt: {
      heading: "Dara's PR recipe",
      steps: [
        "Reproduce the issue first.",
        "Make the smallest fix that solves it.",
        "Split unrelated problems into their own PRs."
      ]
    }
  },
  {
    id: "8h0ASznF390",
    title: "T3 Code V2 has changed EVERYTHING",
    kind: "conversation",
    published: { iso: "2026-10-06T20:15:12Z", label: "Oct 6, 2026" },
    seconds: 1202,
    summary:
      "Dara and I talk about how Orchestrator V2 changed the way we work. There's no demo here. For that, watch \"T3 Code V2 changes EVERYTHING\" above.",
    moments: [
      { at: 8, text: "Orchestrator V2 passes context from one agent to the next, so a thread can go from Claude to Codex and back." },
      { at: 72, text: "Agents inside T3 Code can start subagents from other providers." },
      { at: 104, text: "Dara's loop. Opus builds, then Codex tests with computer use and reviews the code." },
      { at: 230, text: "There's no setting for this. Dara writes when to start subagents in his AGENTS.md." },
      { at: 552, text: "Asking agents for five versions of a design and picking one." }
    ],
    tryIt: {
      heading: "Try it",
      steps: [
        "Write down in your AGENTS.md when to start subagents, like which agent reviews and which one tests."
      ]
    },
    note: "At the time, Claude sometimes ended its turn while a long command was still running. Dara had patched some of those cases."
  }
]

export const youtubeUrl = (id: string, at?: number) =>
  `https://www.youtube.com/watch?v=${id}${at ? `&t=${at}s` : ""}`

export const thumbnailUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

export const timestamp = (seconds: number) => {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = String(seconds % 60).padStart(2, "0")
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`
}

// ISO 8601 duration for schema.org, e.g. PT28M28S.
export const isoDuration = (seconds: number) =>
  `PT${Math.floor(seconds / 60)}M${seconds % 60}S`
