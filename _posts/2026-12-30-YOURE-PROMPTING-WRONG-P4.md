---
layout: post
title: "You're Prompting Wrong, Part 4"
subtitle: "Why your agents review is meaningless"
date: 2026-12-30  06:36:00
author: "Krystian Wojcicki"
header-img: "img/posts/jekyll-bg.jpg"
comments: true
tags: []
---

"Is this PR correct" or "Does this presentation look good to you" are both terrible and actively harmful prompts! But people use them all the time.

Why are they terrible?

LLMs are predisposed, through their training, to be conforming and agree to whatever the user has said. If you ask an LLM is something good then it's predisposed to agree with you, say it's amazing (this is why AI psychosis happens) and skip the actual work of verifying if what you provided is correct.

While this agreeability doesn't inherently sound beneficial, it's actually amazing when wielded correctly. The key is to directly steer the agent into doing the work you want done rather than implicitly relying on it. 

It's really, simply instead of "Is this PR correct" do "What bugs does this PR have", instead of "Does this presentation look good to you" do "Whats wrong with this presentation".

This is called an adversarial agent. An adversarial agent is one that is steered towards finding mistakes, faults or contradictions in the work. 

![Picture showing the results of asking an AI if a commit is good or faulty](/img/posts/adversarial-agent-vs-not.png)

As you can see in the above example, given the same commit an agent steered towards finding faults found faults and the agent steered towards agreeing with me agreed with me.

### Stopping point

Again, because the agents are predisposed to agreeing with you they will try their hardest to find an issue in the work provided. 

This can lead to the agent contriving faults that don't exist or don't apply.

How can you deal with this?

It depends on how involved you are in the process. 

If you are performing HITL (human in the loop), where you are actively reviewing the agents work, then you can work through the faults the adversarial agent has found and decide yourself which to fix and which are just hallucinations.

If you are performing HOTL (human on the loop), where you monitor the system from the outside and step in as necessary, then OpenAI and Anthropic have some amazing suggestions for you. 

Firstly OpenAI's public [adversarial review prompt](https://github.com/openai/codex-plugin-cc/blob/main/plugins/codex/prompts/adversarial-review.md) tells the agent to ["If the change looks safe, say so directly and return no findings"](https://github.com/openai/codex-plugin-cc/blob/db52e28f4d9ded852ab3942cea316258ae4ef346/plugins/codex/prompts/adversarial-review.md?plain=1#L71), basically don't be nitpicky and ["Be aggressive, but stay grounded. Every finding must be defensible from the provided repository context or tool outputs"](https://github.com/openai/codex-plugin-cc/blob/db52e28f4d9ded852ab3942cea316258ae4ef346/plugins/codex/prompts/adversarial-review.md?plain=1#L62-L63) steering the agent to only produce findings that can be grounded in the source code. Anthropic recommends adding an [adversarial verifier](https://claude.com/resources/articles/using-llms-to-secure-source-code#4-verification-filter-out-non-exploitable-findings) to the loop. An adversarial verifier assumes the findings the adversarial review agent found are false positive and attempts to prove just that.

If you're interested in keeping your HOTL system up and running then you'll eventually need to setup evals for your [AI agent](https://www.anthropic.com/research/demystifying-evals-for-ai-agents).

### Conclusion

Don't ask an agent why something is correct, ask the agent to prove why it's wrong. You'll get much higher signal and confidence in the verification and the end result of your work will be head and shoulders above the rest.