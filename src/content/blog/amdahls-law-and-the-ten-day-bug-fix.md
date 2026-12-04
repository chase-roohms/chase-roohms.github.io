---
title: "Code Twice as Fast. Still Ship on Thursday."
date: "2026-12-03"
author: Chase Roohms
image: "/blog-images/race-car-in-traffic.webp"
imageWidth: 1672
imageHeight: 941
description: "Take a ten-day bug fix. Even if AI wrote the code instantly, the customer would still wait eight days. Amdahl's Law explains where I'd spend the next dollar."
topics: ["AI", "Automation"]
series: "ai-at-work"
slug: "amdahls-law-and-the-ten-day-bug-fix"
icon: "FaExchangeAlt"
---

Say a customer reports that the CSV export drops the last row of their report. Ten days later, Support emails them with a fixed build. They're happy the numbers finally add up, but they'd like to know what took ten days. Fair question.

Now give the developer an AI coding tool. It helps them track down the bug, write a regression test, and get a fix ready in one day. That used to take two. If I'm the engineer who just got a day back, I'm pretty happy with that tool.

How much sooner does the customer get their export? That depends on what happens either side of the pull request.

## Where Did the Ten Days Go?

The export works fine with Support's test data, so they ask the customer for a sample. Now they can reproduce the bug and file a ticket. It sits in the backlog until a product manager assigns it. We're already halfway through the customer's wait when the developer opens their editor.

After the fix and its tests are ready, another engineer reviews the change. It ships in the next release, or the team puts together a build just for that customer. The clock stops when Support sends the link.

<figure class="my-6">
  <img src="/blog-images/ten-day-bug-fix.webp" alt="Ten days from report to customer follow-up. Five days pass before a developer starts, two go to the fix and tests, and three go to review, release, and follow-up." class="rounded-lg w-full" width="1920" height="716" loading="lazy" />
</figure>

If your dashboard starts the clock when a ticket moves to *In Progress* and stops it when the developer opens a pull request for review, you can report a 2x speedup. The customer can report a 10% shorter wait. Both numbers are right. I'd want to know which one we promised when we bought the licenses.

## Amdahl's Law, Minus the Extra CPUs

Gene Amdahl made a similar point about parallel computing in 1967. Take a fixed job and double the processors. Ideally, the part you can split between them takes half as long. The part that has to run in sequence takes just as long as before. [Amdahl's original paper](https://doi.org/10.1145/1465482.1465560)

The same math works for our ticket. Hold everything else constant and divide the two engineering days by whatever speedup you think AI can deliver.

`Days the customer waits = 5 + (2 / coding speedup) + 3`

See where the curve flattens out? Give the developer a tool that writes a perfect fix the instant they open the ticket and the customer **still waits eight days**.

<figure class="my-6">
  <img src="/blog-images/coding-speedup-customer-wait.webp" alt="Customer wait falls from ten days at normal coding speed to nine at 2x, eight and a half at 4x, and eight and a quarter at 8x. The lower limit is eight days." class="rounded-lg w-full" width="1440" height="800" loading="lazy" />
</figure>

Suppose you ship every Thursday. Anything ready by Wednesday evening goes in the build. Finish Thursday morning and you've missed it.

<figure class="my-6" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px">
  <img src="/blog-images/release-calendar-usual.webp" alt="Without AI, the fix is ready Thursday, December 10. It misses Wednesday's cutoff and ships Thursday, December 17." width="1080" height="858" loading="lazy" style="width:100%;height:auto;margin:0" />
  <img src="/blog-images/release-calendar-ai.webp" alt="With AI, the same fix is ready Wednesday, December 9, before the cutoff. It ships Thursday, December 10." width="1080" height="858" loading="lazy" style="width:100%;height:auto;margin:0" />
</figure>

Here, finishing a day earlier gets the fix to the customer a week earlier. Now suppose I was already going to finish on Wednesday. AI gets me done on Tuesday. The customer still gets Thursday's build.

I'd still take the time back. I can pick up the next bug in my queue. Maybe *that* customer's fix makes the build too. If that's what we bought the seats for, I'd look at how many fixes made the release and how long those tickets sat waiting for an engineer.

## Same Queue, Different Ticket

A prospect tells Sales they'll sign if the product can export an audit log. Will a download button do, or does their security team need a live feed of events? Product has to find out and decide what gets bumped to make room. Even if the download button is enough and a developer builds it before lunch, the deal can sit for two weeks waiting for the prospect to try it.

A scanner flags a vulnerable library. Security checks whether we ship that version, then spends most of the week finding the team that owns the build. Once the ticket lands, the engineer bumps the version before their next meeting. I'd start with the time we spent looking for an owner.

## Pick a Ticket and Read the Timestamps

Pull up the last customer bug your team closed. Between the support case and the engineering ticket, you can usually see when the report came in, when an engineer started, and when they opened the PR. Now check the release record against the support thread. When was a fixed build available to *that customer*? When did somebody send them the link?

Maybe the fix shipped and Support only found out when the customer asked for an update. Posting the build link to the original case would spare them that email. If the delay was in reproducing the bug, that's where I'd try AI. Have the assistant pull the product version, sample input, and expected row count from the thread. Support can ask for whatever's missing in one reply and check the export against the customer's numbers.

## Where Would You Spend the Next Dollar?

Back to the export bug. We've bought the coding assistant. We could spend more to double coding speed again, or keep the tool we have and work on triage and release notifications. Look at how much of the customer's wait each choice buys back.

<figure class="my-6">
  <img src="/blog-images/delivery-options.webp" alt="The original ticket takes 10 days: 5 in triage, 2 coding, and 3 in release and follow-up. Twice-as-fast coding brings the total to 9. Doubling coding speed again gets it to 8.5. Keeping the one-day fix and cutting the other stages to 3 and 2 days gets the customer the build in 6." class="rounded-lg w-full" width="1440" height="940" loading="lazy" />
</figure>

Before I'd bet a budget on that example, I'd pull a month's worth of similar cases and sit down with the support lead who's been chasing build numbers every Friday. If the same gap keeps showing up, wire up the notification for one product. On the next batch of fixes, did customers get the build link any sooner?

For a company with queues like those, I'd take **$1 million to spend across the whole delivery process over $10 million I could only spend on development tools**. I'd buy the coding seats. Then I'd put the next dollar wherever we can buy back the most time for the customer who's still waiting to rerun that export.
