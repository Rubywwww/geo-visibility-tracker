# GEO Visibility Tracker

A prototype for checking whether AI search recommends a product, and for deciding each week what to fix.

**[Try the interactive demo](https://rubywwww.github.io/geo-visibility-tracker/)** (fictional data)

![Demo walkthrough](demo.gif)

## The problem

Buyers now ask ChatGPT, Google AI Mode and Perplexity which tool to use. Generative engine optimization (GEO) is the work of getting named in those answers.

It is hard to measure. The same question gives different answers from one day to the next, so a single check proves little. AI engines also change by themselves, and a rise in mentions can have nothing to do with the content you published.

## What I built

A weekly loop with a control group. Some questions are tracked and never worked on, so the tracker can separate the effect of the content from changes in the engines.

```mermaid
flowchart LR
  A[Question bank] --> B[Ask the AI engines]
  B --> C[Answer log]
  C --> D[Scorecard against control group]
  D --> E[Weekly report, up to 3 actions]
  E --> F{A person approves}
  F -->|Yes| G[Publish and log the date]
  G --> B
```

## Where the questions come from

A tracked question should be one that a real buyer asks. Each question in the bank records its source:

| Source | What to look for |
|---|---|
| Sales calls | Questions buyers ask before they choose a tool |
| Support tickets | Questions customers ask in their own words |
| Search data | Longer queries that already bring people to the site |
| Forums | Questions people ask each other when no vendor is in the room |

Questions do not mention the product by name, because an AI engine will nearly always name a product it was asked about. Each topic keeps at least one question in the control group.

You can add and delete questions in the demo. In a real pilot, lock the list before the baseline ends. Deleting weak questions later would make the result look better than it is.

The questions and sources in this demo are made up.

## How the scoring works

| Measure | Rule |
|---|---|
| Mention rate | Share of answers that name the product, over a rolling 28 days |
| Baseline | The first 14 days, with nothing published |
| Lift | Change in the worked-on questions minus change in the control questions |

### Why the pilot runs for 60 days

The pilot needs an end date that is set before it starts. Otherwise it is easy to stop on the first good week, or to keep going without an answer. Day 60 gives each stage enough time:

| Days | What happens | Why it needs the time |
|---|---|---|
| 1 to 14 | Measure only | Sets the starting point before anything changes |
| 14 onwards | Publish up to three actions a week | AI engines take time to pick up new content |
| 33 to 60 | Final 28-day average | Starts 19 days after the first actions, so early changes have time to show |

A decision on day 30 would mostly measure the time before the changes took effect. Sixty days is a judgement, not an industry standard. Actions approved late in the pilot may not show their full effect by then.

### The decision on day 60

| Lift over the control group | Decision |
|---|---|
| 10 points or more | Widen it to more questions, products or countries |
| From 5 up to 10 | Run 30 more days, then check again |
| Under 5 | Stop, or rethink the approach |

The thresholds are also a judgement. Set them before the pilot starts, so the results cannot influence them.

### What triggers an action

Each worked-on question is checked against these rules in order. The first match becomes the proposed action.

| Signal | Action |
|---|---|
| Described wrongly 3 or more times | Correct the facts |
| Mention rate drops 25 points in 14 days | Refresh the page |
| Named in 80% or more of answers | Leave it alone |
| Our page is cited, but the product is not named | Name the product |
| Named under 15%, with no page on the topic | Write a page |
| Named under 15%, with a page | Go off-site |

## What's in the demo

- **Dashboard:** mention rate against the control group, share of voice, and results by topic and engine.
- **Actions:** the week's proposals with the reason and a short brief. Approve or decline them and the later results change.
- **Questions:** the question bank with the source of each question. Add or delete questions and every result updates. Changes stay in your browser.
- **Answer log:** who gets named in each answer, and which pages are cited.
- **Competitors and weekly report:** how each rival gets cited, and a report ready to paste into Slack.

Move the slider from day 14 to day 60 to run the pilot.

## What is real and what is simulated

The scoring, action rules and approval step are working code in `engine.js`. The AI answers are simulated, and so is the effect of each action. The demo shows how the decisions are made. It is not evidence that GEO work raises mentions.

A live version would need an answer collector, such as [OpenSEO](https://github.com/every-app/open-seo) or a search data API, in place of the `collect` function. That connection is not built.

## Run it

Open `index.html` in a browser. There is nothing to install.

To run the tests with Node 20 or later:

```
node --test
```

## Tools

Plain HTML, CSS and JavaScript, with tests in Node. Built with Claude Code.

## About this repo

This is a portfolio demo. Quillstock, its competitors and all the data are fictional.
