import type { Article } from "./types.ts"

export const harnessTaxClaudeCode: Article = {
  slug: "harness-tax-claude-code",
  title: "Do Claude Models Need Claude Code? The Harness Tax Explained",
  description:
    "Do models work better in their own harness? What Arena's HarnessTax study found, and when I stay in Claude Code or Codex instead of switching to Pi.",
  summary:
    "The harness tax is the extra money you pay when a model runs in a heavier harness without solving more tasks. Arena's HarnessTax study found that harness choice barely moves success rates but changes cost a lot, and the minimal open-source harness Pi was competitive. My take is to stay in Claude Code or Codex if you're on a subscription, and to try open-source harnesses like Pi when you pay through the API.",
  published: "2026-12-09",
  video: {
    id: "zwiyzUxdF3g",
    title: "Do Claude models really need Claude Code?",
    uploaded: "2026-10-16",
    durationSeconds: 711
  },
  takeaways: [
    "A harness is the software around a model that gives it tools, context and a way to run tasks. Claude Code, Codex and Pi are all harnesses.",
    "Arena's HarnessTax study ran models through Claude Code, Codex CLI and Pi. Harness choice had little effect on success rate but a big effect on cost.",
    "Pi gives the model four tools and a short system prompt, which makes it one of the cheapest harnesses to run.",
    "Cheaper has a price. In several of the study's comparisons, Pi solved slightly fewer tasks than Claude Code.",
    "In my own small benchmark, a DeepSeek model completed more tasks in DeepSeek's own harness than in Pi or Codex.",
    "On a subscription, stay in the model's first-party harness. On API billing, test open-source harnesses like Pi.",
    "The best comparison is real work. Run small tasks through different harnesses and see how each one feels."
  ],
  sections: [
    {
      heading: "What is the harness tax?",
      at: 0,
      blocks: [
        "It feels like a new model drops every day, and new harnesses keep arriving with them. DeepSeek has a harness. Anthropic has Claude Code. OpenAI has Codex. As a user, how do you tell whether a model is worth switching harnesses for?",
        "The harness tax is what you may be paying when you accept a model's default harness without comparing it to others. The same model can solve about the same number of tasks in two harnesses and cost much more in one of them. I wanted to know if we're all paying it, so I read the research and ran a test of my own."
      ]
    },
    {
      heading: "What is a coding agent harness?",
      at: 36,
      blocks: [
        "A harness is the software that wraps a model. It decides which tools the model can call, what goes into its context and how it carries out a task. Think of it as the model's arms. Without them, the model can't do much.",
        "No two harnesses are built the same. Some ship a large set of tools and built-in extras meant to make the model perform better. [Pi](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/README.md) has four. Those differences change how a model writes code, how it reasons and how much it spends. That's why it matters which models go in which harnesses.",
        "There's no definitive answer yet. But the research gives us a good place to start."
      ]
    },
    {
      heading: "What did the HarnessTax study find?",
      at: 80,
      blocks: [
        "The research is [HarnessTax](https://arena.ai/blog/coding-agents-harness-tax), published by Arena, the site where you can test and compare models against each other. The team ran models through Claude Code, Codex CLI and Pi on two benchmarks, SWE-bench Lite and Terminal-Bench 2.0, and measured both success and cost.",
        "Their headline finding is that harness choice has little effect on task success rate but can significantly affect cost. I agree with that. Depending on the harness, the cost of the same work moves a lot.",
        "Their charts plot a Pareto frontier, the line of setups that get the most tasks done for the least money. Pi lands on that line. That's a little funny. An open-source harness with almost nothing in it is one of the most cost-efficient options in the study.",
        "I'd run a similar test before reading it, and my results lined up with theirs."
      ]
    },
    {
      heading: "Why is Pi so cheap to run?",
      at: 148,
      blocks: [
        "Pi is one of the simplest coding harnesses out there. It gives the model four tools, `read`, `write`, `edit` and `bash`. Its system prompt is short too. It tells the model it's an expert coder, lists the four tools and lets it get to work.",
        "Claude Code and Codex set up their models very differently. Their system prompts used to be long, with hundreds of lines on how the model should behave. I think that verbosity explains a lot of the weaker Claude Code behavior in the models before Opus 5.5. My understanding is that Anthropic trimmed the harness down a lot when Opus 5.5 came out. Opus 5.5 in Claude Code today is concise, and it feels good to work with.",
        "A small toolset and a short prompt mean fewer tokens on every task. In the study, Pi stays on the cost frontier. I see the same thing in my own usage. When I'm paying with an API key, I get much more out of Pi than out of Claude Code or Codex, so it's what I usually reach for when I'm testing agents."
      ]
    },
    {
      heading: "Is a cheaper harness worth a lower success rate?",
      at: 280,
      blocks: [
        "So should everyone daily drive Pi? I don't think so. In several comparisons in the study, Pi was cheaper than Claude Code but solved slightly fewer tasks.",
        "You could call a gap of a percent or so negligible. For me it isn't. I pay for subscriptions, not the API, so my cost is already subsidized. If Pi would be about 1% more wrong, I have no reason to pick it over Claude Code or Codex. The savings only matter when you pay per token.",
        "If I ran a company trying to get more people onto coding agents safely and cheaply, I'd look hard at Pi.",
        "The results also shift by benchmark. I think Terminal-Bench 2.0 is the harder of the two, and harnesses differ in how they call tools, handle long-running tasks and compact context. The same model can perform quite differently depending on the harness around it."
      ]
    },
    {
      heading: "Do models perform better in their own harness?",
      at: 405,
      blocks: [
        "Does all this mean open-source harnesses are just better? I don't think so. I believe some pairings win no matter what, when a model was built for a specific harness.",
        "I ran my own benchmark on the same tasks as Terminal-Bench. It isn't statistically significant. It's vibe data that shows trends, not proof. But one pattern showed up. Completion rates were higher where the model matched the harness.",
        "A DeepSeek model completed more tasks in DeepSeek's own harness than in Pi, Codex or the other harnesses I tested. The cost told the opposite story. Pi was the cheapest and DeepSeek's harness was the most expensive. Claude Code and Codex also ran a little faster in my runs.",
        "The Arena team reached a different conclusion on this point. They found that models can perform well outside their provider's harness. My numbers are rough, but they pushed me the other way.",
        "I think there's a real benefit to putting a model in the harness it was built for. I won't give up that extra performance when the cost difference is small. I'm not going to put Opus 5.5 in Pi to save a little money if it ends up a few percent less accurate. I'd rather pay more for a higher success rate."
      ]
    },
    {
      heading: "How to compare coding agent harnesses on your own tasks",
      at: 570,
      blocks: [
        "Benchmarks are useful, but they sit apart from the work you actually do. I'd rather see how models perform side by side on my own tasks, and [T3 Code](https://github.com/pingdotgg/t3code) makes that easy.",
        "T3 Code's Orchestrator V2 added providers. You open the providers settings, add one, pick something like Pi, and it works. In the video I ask Claude Code to open an instance of Pi running GPT-6.1 Sol and organize my desktop. That task needs no deep thinking and no strict correctness. I want it done fast and cheap, so Claude Code hands it to Pi, which starts working through the 55 items on my desktop in its own panel.",
        "Run small tasks like that and notice how each model and harness feels. You'll understand them better than any leaderboard can show you."
      ]
    },
    {
      heading: "Should you use Claude Code or an open-source harness?",
      at: 671,
      blocks: [
        "So are we all paying the harness tax? Kind of.",
        "If you want the newest models and you have a subscription, use them in the harness their company ships. Subscriptions are the best deal in AI usage right now, and the first-party harness gets the most out of the model.",
        "If you pay through the API or run coding agents for a whole company, try open-source harnesses like Pi. You can cut costs a lot for a small hit in success rate."
      ]
    }
  ],
  faqs: [
    {
      question: "What is the harness tax in AI coding agents?",
      answer:
        "The harness tax is the extra money you spend when a model runs in a heavier harness without solving more tasks. Arena's HarnessTax study found that harness choice barely changes success rates on SWE-bench Lite and Terminal-Bench 2.0 but can significantly change cost."
    },
    {
      question: "Do Claude models perform better in Claude Code?",
      answer:
        "Arena's HarnessTax study found that the same model solves about as many tasks in Claude Code, Codex CLI or Pi, while Claude Code often costs more. In several comparisons Pi solved slightly fewer tasks than Claude Code. On a subscription I stay in Claude Code, because the extra cost doesn't reach me."
    },
    {
      question: "What is the Pi coding agent?",
      answer:
        "Pi is a minimal, open-source coding harness that gives the model four tools, read, write, edit and bash. Its short system prompt keeps token costs low, and Arena's HarnessTax study found it competitive on both cost and success rate."
    },
    {
      question: "Should I use an open-source harness instead of Claude Code or Codex?",
      answer:
        "It depends on how you pay. On a subscription, the first-party harness is the better deal because the cost is already covered. If you pay per token through the API, open-source harnesses like Pi can cut costs for a small drop in success rate."
    },
    {
      question: "How can I compare coding agent harnesses myself?",
      answer:
        "Run small, real tasks through different harnesses and see how each one feels. T3 Code lets you add providers like Pi and call them from another agent, so you can compare models side by side on your own work."
    }
  ]
}
