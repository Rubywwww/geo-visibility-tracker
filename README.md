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

## How the scoring works

| Measure | Rule |
|---|---|
| Mention rate | Share of answers that name the product, over a rolling 28 days |
| Baseline | The first 14 days, with nothing published |
| Lift | Change in the worked-on questions minus change in the control questions |
| Decision on day 60 | Widen at 10 or more points of lift, stop under 5, run 30 more days in between |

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
- **Questions and answer log:** every tracked question, who gets named, and which pages are cited.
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
