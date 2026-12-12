import type { Article } from "./types.ts"

export const t3CodeNewFeatures: Article = {
  slug: "t3-code-new-features",
  title: "What Is T3 Code? The Best New Features for Running AI Agents",
  description:
    "T3 Code puts all your coding agents in one app. Here are the newest features I use most, from phone access to browser previews and usage tracking.",
  summary:
    "T3 Code is an open source app that shows all of your coding agents, like Codex and Claude, working in one place. The newest updates add themes, remote and phone access to the same threads, a built-in browser for previewing apps, GitHub pull request tools and a usage dashboard for tokens and costs.",
  published: "2026-12-09",
  video: {
    id: "TGEtkQCvnM8",
    title: "Theo's Codex clone is still good?",
    uploaded: "2026-09-01",
    durationSeconds: 654
  },
  takeaways: [
    "T3 Code is a harness for harnesses. It shows every agent you run in one app and adds developer tools around them.",
    "You can run T3 Code on a Linux server and reach the same threads from your laptop or your phone.",
    "The Connections settings cover network access, Tailscale HTTPS and T3 Connect.",
    "The built-in browser lets you click an element or draw on a region and tell the agent what to change.",
    "Pull requests open inside the app with a timeline, a diff viewer and actions like explaining the PR or fixing review findings.",
    "The usage dashboard shows sessions, tokens and models across providers, so you can tell whether your agents are worth what they cost."
  ],
  sections: [
    {
      heading: "What is T3 Code?",
      at: 0,
      blocks: [
        "[T3 Code](https://github.com/pingdotgg/t3code) is a harness for harnesses. It lets you watch all of your agents work in one place, and it adds developer tools on top that make a real difference to how much I get done. GitHub lives inside it. So does my VPS.",
        "I've used Cursor, Codex, Claude and pretty much every other tool since they came out, about two years now. T3 Code is still one of the best software engineering experiences I've had in any app.",
        "I covered the basics in a video about a month before this one. This article sticks to what's new and how I've used it over the past couple of months."
      ]
    },
    {
      heading: "How to change the theme in T3 Code",
      at: 58,
      blocks: [
        "T3 Code has a new look. The screen in my video uses a T3 Chat theme, and the appearance settings have plenty of other options to pick from. A community contributor built this, and it's a great change.",
        "You can also change how text looks and remap your key bindings. That's nice to have, but it's not the main reason I use the app."
      ]
    },
    {
      heading: "How to use T3 Code on a remote server or your phone",
      at: 90,
      blocks: [
        "The feature that matters most to me is connecting T3 Code to Linux machines and other computers. It all starts in the Connections tab in settings. Mine has network access turned on, Tailscale HTTPS available, T3 Connect set up and agent activity publishing enabled.",
        "I don't run T3 Code on one machine. I run it on a lot of them, and I get the same experience on each one. One of my remote environments is a VPS.",
        "Updating that server shows how this feels in practice.",
        {
          steps: [
            "Start a new conversation and pick the server by name.",
            "Choose a folder on that machine.",
            "Open the terminal and paste the update command."
          ]
        },
        "That's it. The server is updated, and I'm using T3 Code on a Linux machine from my laptop.",
        "Then I closed the laptop and picked up my phone. The phone showed the exact same conversation. I asked the agent to build and host a website showing off what's new in T3 Code, with a well-designed HTML page I could send to viewers. The message showed up on my computer too. The agent kept working on the Linux machine in the background while I moved on."
      ]
    },
    {
      heading: "How to preview your app inside T3 Code",
      at: 233,
      blocks: [
        "Threads are still great, and you can pin the ones you come back to.",
        "One of my projects on the Linux machine is a harness benchmark. It had nothing to look at, so I asked the agent to build a front end I could open in the preview. The side panel lets me watch the agent in different ways, including the shared workspace and the files it's working with.",
        "The built-in browser is now one of the best tools I know for working with agents. It's a full browser inside T3 Code. I pushed some changes so sign-ins over OAuth work in it too.",
        {
          list: [
            "Click an element and tell the agent what to change, like renaming a heading.",
            "Draw over a region and give an instruction. I told it to remove a row of check marks because they looked like AI slop.",
            "Take a screenshot and reveal it in Finder.",
            "Shift-click to record the screen, and find the video in a folder when you stop."
          ]
        },
        "You get a whole developer setup in one application, and it works well when you're building apps."
      ]
    },
    {
      heading: "How to review GitHub pull requests in T3 Code",
      at: 375,
      blocks: [
        "Text wrapping was broken in T3 Code at one point. I noticed it and opened the fix from the pull request feature inside the app. I've since [added a way to approve PRs right in the header](/t3-code#contributions).",
        "The PR view shows what you'd see on GitHub. You get the timeline and the code changes in a clean diff viewer, so you don't need a separate browser tab. There are buttons to open the PR on GitHub, close it or explain it.",
        "I found one more while recording. You can tell an agent to fix the review findings in the current thread, and it starts working through them. Small touches like this are easy to miss, so spend a few minutes clicking around.",
        "There's also a GitHub panel that shows everything happening in the repositories you work in. Mine showed the T3 Code repo, including a contributor's PR adding the Pi coding agent that ran about 200,000 lines. You can search pull requests from the panel too. Thanks to everyone who contributes to this project."
      ]
    },
    {
      heading: "How to track your AI agent usage and costs",
      at: 530,
      blocks: [
        "The usage tab is huge. It shows all of your sessions and how much you've used Codex, Claude, Grok and other agents in one place. You can look back 90 days, check tokens from the past 24 hours and see which models you used.",
        "I think keeping that big picture in your head matters. It tells you how many agents you're running, how much money you're spending and whether the work is worth it.",
        "All of my numbers come from one Codex subscription and one Claude subscription, and the dashboard showed 88 million tokens. I've gotten a lot out of those two plans.",
        "If you want to contribute to T3 Code, read the `CONTRIBUTING.md` in the repo first. If you see an issue, take a screenshot, point an agent at it and try for a better implementation. If you're coming from the right place, someone will look at it."
      ]
    }
  ],
  faqs: [
    {
      question: "What is T3 Code?",
      answer:
        "T3 Code is an open source app that shows all of your coding agents working in one place. It adds developer tools around them, including GitHub pull requests, a built-in browser and access to remote machines."
    },
    {
      question: "Can I use T3 Code from my phone?",
      answer:
        "Yes. You can run T3 Code on a server and connect to it from your phone, and the phone shows the same conversations as your computer. Agents keep running on the server while you're away from your laptop."
    },
    {
      question: "Can T3 Code run agents on a remote Linux server?",
      answer:
        "Yes. You can connect T3 Code to a VPS or another Linux machine, start a conversation there and use its terminal. The Connections settings include network access, Tailscale HTTPS and T3 Connect."
    },
    {
      question: "Does T3 Code track token usage and cost?",
      answer:
        "Yes. The usage tab shows your sessions, tokens and models across providers like Codex and Claude. You can look back as far as 90 days or check the past 24 hours."
    },
    {
      question: "Can T3 Code review GitHub pull requests?",
      answer:
        "Yes. T3 Code opens pull requests inside the app with a timeline and a diff viewer. You can explain a PR, close it, open it on GitHub or have an agent fix review findings in the thread."
    }
  ]
}
