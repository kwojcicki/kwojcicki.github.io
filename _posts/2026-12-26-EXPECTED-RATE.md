---
layout: post
title: "World of Warcraft Forever and Statistics"
subtitle: "Using the poisson distribution to see if you are as unlucky as you think you are"
date: 2026-12-28  09:36:00
author: "Krystian Wojcicki"
header-img: "img/posts/jekyll-bg.jpg"
comments: true
tags: []
---

<script type="text/x-mathjax-config">
  MathJax.Hub.Config({ TeX: { extensions: ["color.js"] }});
</script>

<script type="text/javascript" async src='https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.2/MathJax.js?config=TeX-MML-AM_CHTML'></script>


[World of Warcraft Forever](https://worldofwarcraft.blizzard.com/en-us/forever) has taken the gaming world by storm, unfortunately alongside the joy of reliving childhood nostalgia is the painful lesson of probability and the Poisson distribution.

Many of the best pieces of equipment are tied to killing a boss repeatedly until the item drops. For example [Magister's boots](https://www.wowhead.com/forever/item=16682/magisters-boots#dropped-by;mode:none) have an approximate ~20% chance of being dropped. That doesn't seem too low compared to [other drop rates](https://www.wowhead.com/forever/item=873/staff-of-jordan), but there are still ample comments explaining the difficulty to get this items.

![wowhead comment complaining about droprate 1](/img/posts/droprate-1.png)
![wowhead comment complaining about droprate 2](/img/posts/droprate-2.png)
![wowhead comment complaining about droprate 3](/img/posts/droprate-3.png)

We can model this with a biased coin. Where heads can represent getting an item and tails is not getting an item. WoW has no bad luck protection so each coin toss is independent (doesn't depend on the outcome of previous runs) and is fixed across all runs.

$$
p = 0.2 \\
P(\text{Getting the item}) = P(H) = p = 0.2 \\
P(\text{Not getting the item}) = 1 - P(H) = 1 - p = 0.8 \\
E(n) = n \times P(H)
$$

We would expect a player, on average, to get 1 boot across 5 runs. 

$$ E(5) = 5 \times p = 1 $$

But how many players actually get a pair in 5 runs? 

$$ P(\text{No drops in 5 runs}) = (1 - p)^5 = 0.32768 $$ 

Close to $$ \frac{1}{3} $$ of the player base would not have their boots in the expected number of runs. 

Those comments mentioned trying to do the run 25 times. 

$$ P(\text{No drop in 25 runs}) = (1 - p)^25 = 0.0038 $$

Close to $$ 0.37\% $$ of the player base would not have a pair of boots after 25 runs. That is pretty rare but at the same time its not even the 99.9th percentile who need to do around 31 runs!

For those of you who took statistics in University that $$ 0.32768 $$ number may look familiar. That's because it's close to $$ \frac{1}{e} $$ and the experiment we just described approximates a [Poisson distribution](https://en.wikipedia.org/wiki/Poisson_distribution).

$$
P(X = k) = \frac{e^{-\lambda} \lambda^k}{k!} \text{ for } k = 0,1,2,\dots
$$

Our biased coin example is known as a [Binomial Distribution](https://en.wikipedia.org/wiki/Binomial_distribution) (A distribution where a fixed probability yes/no question is asked multiple times). A Poisson distribution counts events occurring at a constant average pace (often times used in queuing theory). 

While they may not seem directly related (considering one measures the distribution of fixed outcomes and the other of fixed rates), the two actually approximate each [other quite well](https://en.wikipedia.org/wiki/Poisson_limit_theorem).

The beauty of the Poisson distribution, in this specific case (finding out how unlucky you are that you're loot hasn't dropped yet), is the formula is independent of the drop rate. Reusing the example of boots

$$
\lambda = np = \frac{1}{a}a = 1 \\
P(X = 0) = e^{-1} = 0.3678
$$

$$ 36.78\% $$ is close to the exact $$ 32.77\% $$ calculated earlier and there is no drop rate directly in the equation! (Of course the error rate is proportional to the droprate).

What if we've killed the boss 5 times the expected drop rate?

$$
\lambda = np = \frac{5}{a}a = 5 \\
P(x = 0) = e^{-5} = 0.006738
$$

You can easily see what the pattern is. Play around with the droprate in the graph below to see how the two distributions compare and to see if you really are as unlucky as you think you are.


<link rel="stylesheet" href="{{ '/css/expected-rate.css' | relative_url }}">
<figure id="drop-graph" aria-label="Expected drops and probability of zero drops">
  <div class="drop-controls">
    <label for="drop-slider">Drop probability (<i>p</i>)</label>
    <input id="drop-slider" type="range" min="0.001" max="0.999" step="0.001" value="0.46">
    <span id="drop-percent">46.0%</span>
  </div>
  <div class="drop-legend">
    <span class="drop-expected">Expected drops</span>
    <span class="drop-exact">No drops</span>
    <span class="drop-poisson">No drops (Poisson approximation)</span>
  </div>
  <svg tabindex="0" role="img" aria-label="Drops versus number of runs. Use arrow keys to pan, plus and minus to zoom, and Home to reset.">
    <defs><clipPath id="drop-clip"><rect></rect></clipPath></defs>
    <g id="drop-grid"></g>
    <g clip-path="url(#drop-clip)">
      <line id="drop-mean" class="drop-expected" stroke-dasharray="5 5"></line>
      <path class="drop-expected"></path>
      <path class="drop-exact"></path>
      <path class="drop-poisson" stroke-dasharray="8 5"></path>
      <circle id="drop-mean-point" class="drop-expected" r="4.5"></circle>
      <text id="drop-label"></text>
    </g>
    <g id="drop-selection" visibility="hidden" pointer-events="none">
      <circle r="5.5"></circle>
      <rect height="30" rx="5"></rect>
      <text text-anchor="middle"></text>
    </g>
  </svg>
  <figcaption>
    <div>
      <button type="button" id="drop-out" aria-label="Zoom out">−</button>
      <button type="button" id="drop-in" aria-label="Zoom in">+</button>
      <button type="button" id="drop-reset">Reset view</button>
    </div>
  </figcaption>
  <noscript>Enable JavaScript to explore the graph.</noscript>
</figure>
<script type="module" src="{{ '/js/expected-rate.js' | relative_url }}"></script>

