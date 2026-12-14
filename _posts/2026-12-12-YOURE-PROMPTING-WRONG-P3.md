---
layout: post
title: "You're Prompting Wrong, Part 3"
subtitle: "Properly using agentic swarm"
date: 2026-12-06  09:36:00
author: "Krystian Wojcicki"
header-img: "img/posts/jekyll-bg.jpg"
comments: true
tags: []
---

Imagine you have a problem that has a well defined scope but has no clear path to success and instead will rely heavily on an extremely experimentation phase with trial and error. What solution should you be reaching for? An agentic swarm of course!

Solving an [incredibly difficult math problem](https://openai.com/index/navier-stokes-solution/#:~:text=Stokes%20resolution%20involved%20on%20the%20order%20of%2010%2C000%20concurrent%20agents), building an ambitious project (think a [compiler](https://www.anthropic.com/research/building-c-compiler#running-claude-in-parallel) or a browser) or detangling cyclical packages at a million package scale. These are all cases where agentic swarms thrive.

Why reach for the agentic swarm?
- Speed is paramount. Agentic swarms produce solutions to problems previously unthinkable by scaling the logic and reasoning compute (alongside the compute these agents are able to harness for their implementation). It's the same principle as tasking a team to complete a project vs a singular developer. 
- Different models and different harness's provide different benefits. A swarm can phase in and out (depending on the stage of the solution) a variety of agents that are better suited for the point at which the project is at. Again think of a project at work, first the principle engineers and architects develop a plan and then they largely phase out as the implementation begins
- You're searching for a global maximum and not a local one. Agents will construct narrowly scoped solutions, by forcing them to work together they look for solutions that are maximally beneficial to all agents not just themselves. 

Now let's go over what characteristics are necessary for an agentic swarm to be successful.

### Definition of Success

The first rule of long running agents is they need a [definition of success](./YOURE-PROMPTING-WRONG-P2). This provides agents a way to know if they are going down the right path or another approach needs to be taken. Without it the agents are walking blind and the solution they deliver will not align with your expectations.

In the case of a math problem a problem statement defined in Lean is an excellent choice, agents can validate that their Lean program validates the problem statement and once that is done then the problem is complete. Sub-problems can also be defined in Lean providing building blocks for parallel agents to work on.

In the case of detangling a complex cyclic package dependency the definition of success would contain a script that validates no cycles exist, that your expected e2e tests pass and that no degenerate short cuts (such as copy / pasting millions of lines of code) were taken.

Agents are incredibly capable of finding solutions to problems. Your job is to define the problem to the highest degree of precision possible.

### Communication

These agents need to communicate with one another, to present their solutions to sub problems, to pose problems they are running into and to claim individual sub problems they are working on. This communication needs to be asynchronous and not limit the agents in how they can communicate (i.e. allow unlimited length, multi-media, threading). 

The easiest solution to this for many developers is a github project, the agents themselves can determine the approach they want to take for structuring and organizing their messages. LLMs are great with `git` and `git` properties serve well as a message box: `git pull`ing a new commit indicates a message has been left, `git push`ing succeeding is sufficient to know your message has been sent. 

### Feedback

While its not your job to be micro-managing the swarm (if you are than you are doing something wrong), you'll occasionally need to provide macro guidance and direction to the swarm. The output it's producing may require corrections or you'll revive a promising thread that got dismissed too early. 

You cannot just cancel all the agents, adjust their prompt and restart them, its impractical and will get lost as new agents join the swarm or their context rots. Instead it needs to be written down and permanently accessible to the agents.

If you're utilizing `git` for the swarm communication you can extend that with a `FEEDBACK.md` which only you amend, alternatively put a pinned message in the communication system used by the swarm. 

### Conclusion

Agentic swarms are incredible for accelerating the rate at which a problem can be solved but it needs to have the proper fundamentals in place: a clear definition of success, the ability for agents to communicate and to receive feedback from you. 

It's also not the right solution for all problems. When the problem lends itself to a structured, methodological and deterministic approach an agent orchestrator is the avenue to pursue. 