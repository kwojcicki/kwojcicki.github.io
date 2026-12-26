---
layout: post
title: "Determinism in the age of Stochasticism"
subtitle: "Why you shouldn't be reaching for an LLM"
date: 2026-12-26  09:36:00
author: "Krystian Wojcicki"
header-img: "img/posts/jekyll-bg.jpg"
comments: true
tags: []
---

Everyone's been handed a new fancy hammer (called LLMs) and every problem around them has turned into a nail perfect for that hammer (even though the majority of cases you're better off with a deterministic code based solution).

Some of that is meta gaming the system (trying to impress your boss, business, scientific institution or shareholders) or to learn what these new frontier tools are capable of. But a large portion of it, is simply the misunderstanding of when to reach for an LLM based solution versus your tried and true deterministic code based solution (which of course could be generated via LLMs).

Trust and cost are the two properties that determine what tool you should reach for.

Let's breakdown the tradeoff's using a simple example. 

You've built a new microservice which has a singular endpoint and no external dependencies. You're ready to put it into the critical path but you need to setup monitoring and alerting so that your team will get paged if the service goes down. 

Do you reach for your typical observability platform (Cloudwatch, DataDog, Grafana) or do you build a bespoke always on agentic SRE?

### Trust

LLMs inherently are stateless, they do not truly learn from past experiences. Memory systems and prompt tweaks try to mimic learning but ultimately fall short. Regardless how much back testing you do, there is always the possibility that the agent will not function as expected. Look at coding agents, defects are still regularly shipped, agents rely on existing unit/integration tests to catch their own bugs and human reviewers frequently catch critical mistakes.

Determinism (code) on the other hand, given the same inputs will always result in the same output. The issue with determinism is that it only behaves as expected under conditions they been coded to abide by. If an unexpected input arrives or unexpected condition occurs all bets are off on how the system will behave. However each time the program is improved, you have confidence that it handles this new case AND all the previous cases. Meaning you truly are moving closer and closer towards an optimal solution.

Changing an LLM prompt may improve an agents performance, improving code will improve a deterministic platforms performance.

For our observability example. An agentic SRE may be able to identify, diagnose and remedy a weird bug that only occurs every Sunday at 11:59pm. A deterministic process would not be able to. But an LLM will also spew false positive pages and miss actual issues. Each time you update your prompt to clarify how the agent should behave you're hoping that it will be acted upon correctly, but you can't be 100% sure it will be. Your typical SaaS observability platforms may not provide you the granularity or functionality you would dream of, but you can confidentiality rely on their existing features. If a metric dips below X% you will get an alarm, the same cannot be said about an agent.

### Cost

We've been living in an AI heaven subsidized by VC funding. LLM subscriptions are costing frontier labs money and API costs are not nearly high enough to justify their long term evaluations. As the blinders get taken off companies will begin re-scrutinizing their token efficiency. 

Deterministic solutions pay a huge upfront development cost and than comparatively minimal cost over time scaling sublinearly with usage. LLM solutions are the reverse, the setup cost is minimal but the cost scales linearly with usage. 

For our observability example. An agentic SRE would take 5 minutes to develop, a simple markdown file with the metrics to look at and how to page the team if something goes wrong. But each time it would run (lets say once a minute) it would chew through a huge number of tokens to reacquaint themselves with the current system context and state. On the other hand a Cloudwatch based system would take some fine tuning to pick the correct baselines but afterwards would cost pennies a month.

### Conclusion

LLM based solutions are amazing because they are quick to prototype AND because you can underspecify what you want and get a answer that makes reasonable assumptions.

Overtime you'll discover the default baked in assumptions that the LLM has are incorrect, so you'll have to steer and guide it in the direction you want. 

As you continue guiding and steering the agent at some point you may realize your prompt really is an abstraction over code and you can automate away the AI with a new deterministic process while preserving the wide breadth of scenarios you may expect to encounter. 

In some cases this may never occur (think of a code review tool), as the sheer possibility space cannot be fully captured via deterministic code. Finally you may also build a hybrid deterministic and stochastic system where the LLM shores up any blinds spots the deterministic tool may have.

The later is where our observability example would likely land. A deterministic alarm would be setup for certain KPIs but an agentic SRE would occasionally take a look.

Don't just chase the latest AI fad, prioritize providing actual customer value and making their lives better. The same way systems evolved (services got deprecated and replaced), agentic systems will be deprecated and replaced as well.
