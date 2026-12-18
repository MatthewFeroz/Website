import type { Article } from "./types.ts"

export const t3CodeOrchestratorV2: Article = {
  slug: "t3-code-orchestrator-v2",
  title: "How to Pass Context Between AI Coding Agents With T3 Code",
  description:
    "Orchestrator V2 in T3 Code moves a conversation from Claude Code to Codex, Pi or any other harness, and lets one agent spawn subagents on another.",
  summary:
    "Orchestrator V2 is the update to T3 Code that lets you pass a conversation from one coding agent to another, like Claude Code to Codex, without pasting the thread. It also lets one agent spawn subagents that run on a different harness. You stop being locked into one tool and can use every subscription you pay for.",
  published: "2026-12-09",
  modified: "2026-12-18",
  video: {
    id: "D1E44MRofVg",
    title: "T3 Code V2 changes EVERYTHING",
    uploaded: "2026-10-09",
    durationSeconds: 1219
  },
  takeaways: [
    "Orchestrator V2 hands a conversation from one agent to another, so you can switch from Claude Opus 5.5 to GPT-6.1 Sol in Codex mid-thread.",
    "When you run out of usage on one subscription, keep working on another without losing context.",
    "Pick models on the price and performance frontier. For me that means Opus 5.5 and GPT-6.1 Sol, used together.",
    "Ask any agent to spawn subagents on other harnesses, and hide them until they need you.",
    "Make agents verify the user experience as well as the code, with subagents trying to break what you built.",
    "Run your agents on a machine that never sleeps and check in from your phone."
  ],
  sections: [
    {
      heading: "What is Orchestrator V2 in T3 Code?",
      at: 0,
      blocks: [
        "Orchestrator V2 is the biggest change to [T3 Code](https://github.com/pingdotgg/t3code) so far. Its headline feature is passing context from one agent to another.",
        "Say you're on a $20 Claude Code plan and you run out of usage. Moving that session to Codex used to be painful. You pasted the entire thread, or you asked the new agent to dig through the old one and hoped it pulled in the right context.",
        "Now you can take any conversation from one agent and continue it in another. That works across harnesses too, including Claude Code, Codex, Pi and Deep Agents. I used to be a Pi user and drifted away from it when I moved to T3 Code. Now that it connects to all my other agents, I'm using it again."
      ]
    },
    {
      heading: "How to switch from Claude to Codex mid-conversation",
      at: 112,
      blocks: [
        "In the video I had a thread where Claude Opus 5.5 was helping me with OBS settings. Opus isn't great at computer use, so I picked Codex in the model selector, chose GPT-6.1 Sol and asked it to open a browser and pull up a YouTube channel.",
        "The handoff went straight from Opus to GPT-6.1 Sol, running in its native Codex harness. It picked up the conversation and the computer use worked. There's no export step and no copy and paste.",
        "Try this on a pull request before you let the second agent change any files.",
        {
          steps: [
            "Ask Claude Code to identify the failing behavior and one thing the fix must preserve. Leave the proposed fix in the thread.",
            "Switch to Codex in the same thread. Ask it to restate the bug, the constraint and the next check without editing anything.",
            "Compare its answer with the original thread. Have it inspect the current diff and run the check. If a constraint is missing, correct it before continuing."
          ]
        }
      ]
    },
    {
      heading: "Which coding agents work with T3 Code?",
      at: 188,
      blocks: [
        "Open Settings, then Providers, and scroll. You'll find Codex, Claude and Cursor, plus a long list of extra agents like Auggie, Amp, Devin and Gemini CLI. Any subscription you have can go in there.",
        "If you pay for a gateway provider, you can add that too. Then you can run Codex with a DeepSeek model or Claude with a GLM model.",
        "This matters for teams. Companies pay thousands of dollars for subscriptions, and plenty of developers have both Claude and Codex without using all of either. Switching between them in one app is the easiest way to use up each usage window."
      ]
    },
    {
      heading: "Do models perform better in their own harness?",
      at: 329,
      blocks: [
        "In my own benchmarks, yes. DeepSeek V4.1 Flash had better task completion rates in DeepSeek's own harness than in the Codex or Claude harness.",
        "That tells me there's a lot left to gain from switching between agents. Different harnesses are better at different tasks, so limiting yourself to one tool like Pi or OpenCode leaves performance on the table."
      ]
    },
    {
      heading: "Which AI coding models are worth paying for?",
      at: 376,
      blocks: [
        "I used to test open models a lot, including DeepSeek and GLM. These days I get more out of finding the best model for the price and sticking with it.",
        "Opus 5.5 is popular for a reason. It's one of the highest performing models for what it costs. If you're paying $200 or even $400 a month for subscriptions, use the models on the Pareto frontier of intelligence against price, using data from Artificial Analysis.",
        "On that chart the frontier runs from Luna up through GPT-6.1 Sol to Opus 5.5. Other models aren't useless. But if you want the most out of your money, stick to the frontier, and skip models like Fable and Astra. Enterprise setups are a different story."
      ]
    },
    {
      heading: "How to spawn Codex subagents from Claude Code",
      at: 487,
      blocks: [
        "You've probably had Claude Code spawn a subagent. Having Claude spawn Codex subagents is new. In T3 Code you just ask the agent to spawn threads, and T3 Code's orchestration tools do the rest.",
        "I asked Opus 5.5 to spawn three Codex subagents to audit the backend of a harness evaluation platform I'm building, split the work evenly and give me a detailed summary. I only said Codex, and it chose GPT-6.1 Sol on its own.",
        "It called `delegate_task` and the three subagents showed up in a new pane. It split them across the three main components of the app, which was the right split. You can open any subagent's thread to watch it or correct it, but I usually just manage the top thread."
      ]
    },
    {
      heading: "Hide subagents until they need you",
      at: 640,
      blocks: [
        "T3 Code can hide a working subagent completely. You go start something else in another project, and the hidden thread comes back when it's done or needs your input.",
        "I think agents are good enough now to kick off and leave until they reach the outcome you asked for. Some people like watching every step, and you can turn this off. I prefer getting the work out of my head so I can pick up the next task."
      ]
    },
    {
      heading: "Mix different harnesses in one task",
      at: 730,
      blocks: [
        "You can get creative here. In a new project I asked for a Deep Agents subagent, a Pi subagent and a Codex subagent to build a simple HTML page showing a burrito rendered in Three.js. The Deep Agents one failed, which I still need to fix. The point stands though.",
        "You're no longer stuck with one harness. You can bring a Codex subscription to most tools. That's less true for an Anthropic subscription."
      ]
    },
    {
      heading: "When should you use subagents?",
      at: 769,
      blocks: [
        "Not always. Some work needs one agent and a person paying close attention to the thread.",
        "Iteration matters more than ever, though. When I add a feature, like a new button or a new path into part of my app, I have the agent spawn subagents to try it the way different users would. They try to make the backend fail and do everything they can to break the system. That's how you get the best results.",
        "There's much more to optimize, like skills that help agents review PRs properly and publish good ones. This is the idea of a software factory, and we're at the start of it."
      ]
    },
    {
      heading: "Restart a thread when your usage limit resets",
      at: 865,
      blocks: [
        "Agents can now wake up when something happens. You can have an agent watch a thread or a pull request, then hide it and snooze it until there's news.",
        "The same idea covers usage limits. If you burn through both your Claude and Codex subscriptions in a day, there's a new setting where one click restarts the thread as soon as your subscription is available again. If you want to get full value from a $200 plan, this matters a lot. Other tools don't offer it.",
        "T3 Code also just added webhooks. I haven't tested them much yet. The goal is to let a thread run when some event happens, like something on your website."
      ]
    },
    {
      heading: "Run your coding agents on an always-on machine",
      at: 958,
      blocks: [
        "Most people run agents on their own laptop. I don't think that's where things are going. People walk around holding half-closed laptops so an agent keeps running, and then the Wi-Fi drops.",
        "My rule is that if I can get an agent onto a different machine, I do. My own setup is a VPS, which I don't think is worth paying for. A computer you plug in and leave running costs a bit of electricity, which is far less than a VPS.",
        "In [my T3 Code phone workflow](/t3-code#phone), I close my laptop and keep the same thread going on a Linux server."
      ]
    },
    {
      heading: "Why you shouldn't lock yourself into one AI subscription",
      at: 1121,
      blocks: [
        "Why lock yourself into one environment where you can only use one subscription? Your workflow should adapt to whatever is best, and you should always be looking for the best deal.",
        "The era of subsidized AI subscriptions will end one day. Until then, use every token you get. Rewrite something in Rust, redesign a friend's website or reorganize your desktop. Just try things.",
        "This generation of models is one of the best we've seen. On the price frontier there are really two worthwhile models, GPT-6.1 Sol and Opus 5.5, and if you're not using both together you're missing out.",
        "Orchestrator V2 is in T3 Code now, free and open source. It took work from the whole community, including Theo and Julius. If you have a change to suggest, follow the contributing rules and open a good PR."
      ]
    }
  ],
  faqs: [
    {
      question: "How do I move a conversation from Claude Code to Codex?",
      answer:
        "In T3 Code, open the thread and pick a Codex model in the model selector, then send your next message. Orchestrator V2 hands the conversation context to the new agent, so you don't have to paste the old thread."
    },
    {
      question: "What can I do when I run out of Claude Code usage?",
      answer:
        "With T3 Code you can continue the same conversation in another agent, like Codex, and keep working. You can also set a thread to restart automatically as soon as your subscription is available again."
    },
    {
      question: "Can Claude Code spawn Codex subagents?",
      answer:
        "Yes, inside T3 Code. Ask the agent to spawn Codex subagents and T3 Code delegates the work, with each subagent getting its own thread you can open or hide."
    },
    {
      question: "Is T3 Code free?",
      answer:
        "Yes. T3 Code is free and open source on GitHub. You bring your own subscriptions, like Claude, Codex or a gateway provider, and use them all from one app."
    },
    {
      question: "Which coding agents does T3 Code support?",
      answer:
        "T3 Code supports Codex, Claude, Cursor, Pi and a long list of other agents, including Amp, Devin and Gemini CLI. You add them under Settings, then Providers."
    }
  ]
}
