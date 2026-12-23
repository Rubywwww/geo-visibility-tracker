# GEO Visibility Tracker

See whether AI search recommends your product, decide what to fix each week, and check whether the fixes worked.

**[Try the interactive demo](https://rubywwww.github.io/geo-visibility-tracker/)** (fictional data)

![Demo walkthrough](demo.gif)

## The problem

People now ask ChatGPT, Google AI Mode or Perplexity "which tool should I use?" and pick from the names in the answer. 

Generative engine optimization (GEO) means improving your content so that AI answers name your product. Two things make it hard to know whether GEO is working:

- **Answers vary.** Ask the same question twice and you can get different names.
- **AI tools change by themselves.** Your product can be named more often even if you did nothing.

This tracker asks the same questions again and again, and uses two groups of questions to tell your work apart from luck.

## The two groups

Every question goes into one of two groups before you start.

| | Worked-on group | Control group |
|---|---|---|
| **What you do** | Improve or write pages to answer these questions | Nothing, only watch them |
| **Example** | "How can a bakery cut daily food waste?" | "How do I price day-old bread?" |
| **What it shows** | What happened with your work | What would have happened anyway |
| **In the demo** | 18 questions | 6 questions |

It works like a medical trial. One group gets the treatment, the other does not, and you compare them.

**An example from the demo.** After 60 days:

- Worked-on questions name the product about 22 points more often than at the start.
- Control questions name it about 4 points more often, although nobody touched them.
- So about 4 points would probably have happened anyway. The other 18 are the **lift**, the part you can credit to your work.

## Where the questions come from

There are four steps to choose the questions, adapted from a GEO course:

1. **List your names.** Write down the brand, the product lines, any feature only you have, and the founder.
2. **Collect real questions.** Start with a few seed words, such as "bakery stock", and add words buyers use, such as "for a small shop". Google Search Console and prompt research, for example in OpenSEO, give more ideas. Check them against sales calls and support tickets, because a suggested question is not proof that people ask it.
3. **Keep the ones worth winning.** Judge each question by its business value, by what the person wants, and by how hard it is to win. Check whether AI already gives the full answer.
4. **Group them by topic and find the gaps.** When people ask, does AI name you? When it names you, is it right? Each problem is one of these six gaps:

| Gap | What it means |
|---|---|
| Visibility | AI does not name you, or names you less than before |
| Positioning | AI names you but gets facts wrong |
| Topic | Buyers ask about it and you have no page |
| Format | You have a page, but it is the wrong type, such as an article where people want a tool |
| Off-site mentions | AI uses other sites that leave you out |
| Brand search | Few people search for you by name |

What the person wants also decides what you make:

| The person... | Example | What to make |
|---|---|---|
| Needs a tool | "How do I set reorder levels for a bakery?" | Something people can use, such as a calculator. An AI answer replaces it less easily |
| Is choosing a product | "What is the best stock control software for a small bakery?" | A page that goes deep on one narrow case. AI already gives the general answer |
| Wants an answer | "How can a bakery cut daily food waste?" | A clear answer in the first two sentences, plus an original example |

Leave your product's name out of these questions. If you name it, the AI will nearly always name it back. Questions that contain your names are scored separately, to check whether AI gets the facts right.

Put questions from the same topics in both groups, so the comparison is fair. Fix the list before day 14. Deleting weak questions later would make the result look better than it is.

## How it works

```mermaid
flowchart LR
  A[1. List the questions buyers ask] --> B[2. Ask the AI tools]
  B --> C[3. Record who gets named]
  C --> D[4. Compare the two groups]
  D --> E[5. Suggest up to 3 fixes a week]
  E --> F[6. A person approves]
  F --> G[7. Publish the fixes]
  G --> B
```

ChatGPT and Google AI Mode are asked every day, and Perplexity every week. 

## Try the demo in three minutes

The demo follows Quillstock, a made-up stock tool for bakeries and cafés.

1. Open **Dashboard** and drag the slider to day 14. Both groups start at about the same level, because no work has been done yet.
2. Drag the slider to day 60. The worked-on line pulls away from the control line, and that gap is the lift.
3. Open **Actions** and decline a few earlier fixes, then go back to the dashboard and see the lift shrink.
4. Open **Questions** and add one of your own.

## Words used in the demo

| Word | Meaning |
|---|---|
| Mention rate | How many answers out of 100 name the product |
| Lift | The rise in the worked-on group minus the rise in the control group |
| Points | The difference between two percentages. From 20% to 30% is 10 points |
| Cited | The AI answer links to your page as a source. It can do this without naming you |
| Share of voice | Of all the times any brand is named, how often it is yours |

## The details

<details>
<summary><b>Why does it run for 60 days?</b></summary>

An end date set in advance stops you from quitting on the first good week, or from carrying on without an answer.

| Days | What happens |
|---|---|
| 1 to 14 | Only measure, to learn the starting point |
| From 14 | Publish up to three fixes a week. AI tools need time to notice them |
| 33 to 60 | The last 28 days are averaged to give the final result |

A result on day 30 would mostly cover the time before the fixes took effect. Sixty days is a judgement, not an industry standard. Fixes made late in the pilot may not show their full effect by then.

</details>

<details>
<summary><b>What happens on day 60?</b></summary>

| Lift | Decision |
|---|---|
| 10 points or more | It worked. Do it for more questions, products or countries |
| From 5 up to 10 | Unclear. Run 30 more days, then check again |
| Under 5 | Too small to trust. Stop, or rethink the approach |

These limits are also a judgement. Set them before you start, so the results cannot influence them.

</details>

<details>
<summary><b>How does it choose what to fix?</b></summary>

Every week it checks each worked-on question from top to bottom. The first match becomes the suggested fix.

| What it sees in the last 28 days | Gap | Suggested fix |
|---|---|---|
| Answers got a fact about the product wrong 3 or more times | Positioning | Correct the facts |
| The mention rate fell by 25 points or more in 14 days | Visibility | Refresh the page |
| The product is named in 80% or more of answers | None | None. It is already winning |
| Your page is cited without your name in 15% or more of answers | Visibility | Name the product on the page |
| The product is named in under 15% of answers, and your page is the wrong type | Format | Change the format, such as an article into a template |
| The product is named in under 15% of answers, and you have no page | Topic | Write a page |
| The product is named in under 15% of answers, and you have a page | Off-site mentions | Get listed on other sites that AI tools cite |

The brand search gap is not in this table, because AI answers cannot show it. It comes from Search Console. The demo shows it under the names in the Questions tab.

If more than three questions need a fix, the most urgent three come first: wrong facts, then pages you already have, then new pages, then other sites.

</details>

## What is real and what is simulated

The scoring, the rules and the approval step are working code. The AI answers and the effect of each fix are simulated, so the demo shows how decisions are made. A live version would need a tool that collects real AI answers, such as [OpenSEO](https://github.com/every-app/open-seo). That connection is not built.

## Run it yourself

Download the files and open `index.html` in a browser. There is nothing to install. `engine.js` holds the data, the simulation and the rules, and must stay in the same folder.

To run the tests with Node 20 or later, use `node --test`.

## About this repo

This is a portfolio demo, built with Claude Code in plain HTML, CSS and JavaScript. Quillstock, its competitors, the questions and all the data are fictional.
