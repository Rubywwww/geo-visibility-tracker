/* GEO Visibility Tracker: simulated answers, plus the real scoring and action rules.
   Runs in the browser (index.html) and in Node (tests/engine.test.js). */
(function (root) {
'use strict';

/* ---------- rules (example values, meant to be reset after a real baseline) ---------- */
var RULES = {
  baselineDays: 14,      // collect only, publish nothing
  windowDays: 28,        // rolling window for every reported rate
  maxActions: 3,         // per weekly report
  leaveAlone: 80,        // % mention rate: already winning
  low: 15,               // % mention rate: effectively absent
  drop: 25,              // points lost between two 14-day halves
  citedNotNamed: 15,     // % of answers that cite our page but do not name us
  wrongFacts: 3,         // answers in the window that describe us wrongly
  widen: 10, stop: 5,    // points of lift over the control group at day 60
  lastDay: 60
};

/* ---------- fictional data ---------- */
var BRAND = {id: 'us', name: 'Quillstock', site: 'quillstock.example'};
var RIVALS = [
  {id: 'cl', name: 'Crumbledge', site: 'crumbledge.example', audience: 'Bakery chains', trait: 'Recipe costing', wins: 'Its own comparison guides'},
  {id: 'pp', name: 'PantryPike', site: 'pantrypike.example', audience: 'Independent cafés', trait: 'Low price', wins: 'Third-party "best tools" lists'},
  {id: 'bw', name: 'Doughdrift', site: 'doughdrift.example', audience: 'Food manufacturers', trait: 'Batch traceability', wins: 'Compliance explainers'},
  {id: 'll', name: 'Loaflane', site: 'loaflane.example', audience: 'Market traders', trait: 'Works offline', wins: 'Video walkthroughs'}
];
var ENGINES = [
  {id: 'chatgpt', name: 'ChatGPT', every: 1, factor: 1},
  {id: 'aimode', name: 'Google AI Mode', every: 1, factor: 0.9},
  {id: 'perplexity', name: 'Perplexity', every: 7, factor: 1.1}
];
/* Where a buyer question was found. */
var SOURCES = {
  search:  {name: 'Search Console',   how: 'Searches that already show or bring people to your site'},
  prompts: {name: 'Prompt research',  how: 'Questions a tool such as OpenSEO suggests for your topic, to check with real buyers'},
  sales:   {name: 'Sales calls',      how: 'Questions buyers ask before they choose a tool'},
  support: {name: 'Support tickets',  how: 'Questions customers ask in their own words'},
  other:   {name: 'Other',            how: 'Anything else, such as forums or interviews'}
};
/* What the person wants. It decides what kind of page to make. */
var INTENTS = {
  tool:   {name: 'Needs a tool',      make: 'Build something people can use, such as a calculator or template.'},
  choose: {name: 'Choosing a product', make: 'Go deep on one narrow case, such as one shop size or one job.'},
  learn:  {name: 'Wants an answer',   make: 'Answer in the first two sentences, then add an original example.'}
};
var VALUES = {high: 'High value', medium: 'Medium value', low: 'Low value'};
var TOPICS = ['Stock control', 'Waste', 'Suppliers', 'Allergens'];
/* p: chance of being named at the start. page: we have a page on the topic.
   lift: what an approved action adds. Zero lift means the action does not work. */
var QUESTIONS = [
  {id: 'q1', source: 'search', intent: 'choose', value: 'high', topic: 'Stock control', text: 'What is the best stock control software for a small bakery?', p: .10, page: 1, lift: .34, rivals: [.72, .60, .2, .35]},
  {id: 'q2', source: 'support', intent: 'learn', value: 'medium', topic: 'Stock control', text: 'How do I track ingredient stock in a café?', p: .06, page: 0, lift: .40, rivals: [.4, .66, .15, .2]},
  {id: 'q3', source: 'sales', intent: 'choose', value: 'high', topic: 'Stock control', text: 'Which bakery stock tools work with my till?', p: .34, page: 1, lift: .30, cite: .55, rivals: [.5, .44, .1, .2]},
  {id: 'q4', source: 'sales', intent: 'choose', value: 'high', topic: 'Stock control', text: 'What are the alternatives to Crumbledge?', p: .88, page: 1, lift: 0, rivals: [.97, .7, .3, .4]},
  {id: 'q5', source: 'support', intent: 'choose', value: 'medium', topic: 'Stock control', text: 'Can I run café stock counts from a phone?', p: .28, page: 1, lift: .22, control: 1, rivals: [.3, .55, .1, .5]},
  {id: 'q6', source: 'prompts', intent: 'choose', value: 'high', topic: 'Stock control', text: 'What stock software do independent cafés use?', p: .32, page: 1, lift: .22, control: 1, rivals: [.45, .7, .1, .3]},
  {id: 'q7', source: 'search', intent: 'learn', value: 'medium', topic: 'Waste', text: 'How can a bakery cut daily food waste?', p: .05, page: 0, lift: .38, rivals: [.35, .2, .25, .1]},
  {id: 'q8', source: 'sales', intent: 'choose', value: 'high', topic: 'Waste', text: 'Which tools forecast how much bread to bake?', p: .62, page: 1, lift: .36, dropDay: 22, dropTo: .2, rivals: [.6, .15, .2, .1]},
  {id: 'q9', source: 'support', intent: 'tool', value: 'medium', topic: 'Waste', text: 'How do I record food waste for a small café?', p: .08, page: 1, article: 1, lift: .3, rivals: [.3, .4, .3, .15]},
  {id: 'q10', source: 'search', intent: 'learn', value: 'low', topic: 'Waste', text: 'What is a normal waste rate for a bakery?', p: .20, page: 1, lift: .28, cite: .5, rivals: [.4, .1, .2, .05]},
  {id: 'q11', source: 'sales', intent: 'choose', value: 'medium', topic: 'Waste', text: 'Is food waste software worth it for one shop?', p: .24, page: 1, lift: .2, control: 1, rivals: [.3, .35, .15, .2]},
  {id: 'q12', source: 'prompts', intent: 'tool', value: 'low', topic: 'Waste', text: 'How do I price day-old bread?', p: .15, page: 0, lift: .2, control: 1, rivals: [.25, .1, .05, .1]},
  {id: 'q13', source: 'support', intent: 'learn', value: 'high', topic: 'Suppliers', text: 'How do I automate flour orders with my supplier?', p: .07, page: 0, lift: .36, rivals: [.45, .25, .3, .1]},
  {id: 'q14', source: 'sales', intent: 'choose', value: 'high', topic: 'Suppliers', text: 'What software compares ingredient prices between suppliers?', p: .40, page: 1, lift: .26, wrong: .3, rivals: [.3, .5, .2, .1]},
  {id: 'q15', source: 'prompts', intent: 'learn', value: 'medium', topic: 'Suppliers', text: 'How do cafés manage several suppliers?', p: .12, page: 1, lift: .30, rivals: [.35, .5, .2, .15]},
  {id: 'q16', source: 'sales', intent: 'choose', value: 'medium', topic: 'Suppliers', text: 'Can stock software send purchase orders by email?', p: .46, page: 1, lift: .2, rivals: [.5, .4, .3, .2]},
  {id: 'q17', source: 'search', intent: 'tool', value: 'medium', topic: 'Suppliers', text: 'How do I set reorder levels for a bakery?', p: .09, page: 0, lift: .35, rivals: [.55, .3, .25, .1]},
  {id: 'q18', source: 'sales', intent: 'choose', value: 'high', topic: 'Suppliers', text: 'Which ordering tools suit a two-shop café?', p: .26, page: 1, lift: .2, control: 1, rivals: [.4, .55, .1, .2]},
  {id: 'q19', source: 'search', intent: 'learn', value: 'medium', topic: 'Allergens', text: 'How should a café keep allergen records?', p: .06, page: 0, lift: .33, rivals: [.2, .2, .7, .05]},
  {id: 'q20', source: 'sales', intent: 'choose', value: 'high', topic: 'Allergens', text: 'What software prints allergen labels for a bakery?', p: .30, page: 1, lift: .28, cite: .48, rivals: [.35, .2, .66, .1]},
  {id: 'q21', source: 'support', intent: 'choose', value: 'medium', topic: 'Allergens', text: 'Does stock software update allergens when a recipe changes?', p: .52, page: 1, lift: .22, wrong: .28, rivals: [.45, .15, .6, .05]},
  {id: 'q22', source: 'search', intent: 'learn', value: 'medium', topic: 'Allergens', text: 'How do I trace a recalled ingredient?', p: .10, page: 1, lift: .26, rivals: [.2, .1, .82, .05]},
  {id: 'q23', source: 'prompts', intent: 'choose', value: 'high', topic: 'Allergens', text: 'Who makes the easiest allergen tool for small shops?', p: .11, page: 1, lift: 0, rivals: [.3, .35, .55, .1]},
  {id: 'q24', source: 'prompts', intent: 'choose', value: 'medium', topic: 'Allergens', text: 'Do I need software for allergen checks?', p: .22, page: 1, lift: .2, control: 1, rivals: [.25, .2, .5, .1]}
];
/* Names people may look up. These questions do contain our name, so they never count towards the mention rate.
   known: chance the AI recognises the name. right: chance the description is then correct.
   searches: Google searches a month, which a live version would take from Search Console. */
var NAMES = [
  {id: 'n1', type: 'Brand',        name: 'Quillstock',       ask: 'What is Quillstock?', known: .93, right: .92, searches: 390},
  {id: 'n2', type: 'Product line', name: 'Quillstock Count', ask: 'What does Quillstock Count do?', known: .72, right: .88, searches: 20},
  {id: 'n3', type: 'Own feature',  name: 'CrumbCast',        ask: 'What is CrumbCast in Quillstock?', known: .22, right: .8, searches: 10},
  {id: 'n4', type: 'Founder',      name: 'Mara Velling',     ask: 'Who is Mara Velling?', known: .66, right: .45, searches: 70}
];
/* From day 30 the engines name every tool a little more often. The control group is there to catch this. */
var DRIFT = {day: 30, add: .05};

/* Six kinds of gap. Search demand is read from the names table, the rest from the AI answers. */
var GAPS = {
  visibility: 'Visibility gap', positioning: 'Positioning gap', topic: 'Topic gap',
  format: 'Format gap', mentions: 'Off-site mention gap', demand: 'Brand search gap'
};
var KINDS = {
  facts:   {gap: 'positioning', name: 'Correct the facts',    lag: 8,  brief: 'Fix the claim on our own page first, then ask the cited source to correct it.'},
  name:    {gap: 'visibility', name: 'Name the product',     lag: 8,  brief: 'Name Quillstock in the paragraph that answers the question, with one specific fact.'},
  refresh: {gap: 'visibility', name: 'Refresh the page',     lag: 9,  brief: 'Compare with the pages now cited, then update the answer, the figures and the date.'},
  format:  {gap: 'format', name: 'Change the format', lag: 13, brief: 'The page is an article, but people want something to use. Turn it into a template or calculator.'},
  write:   {gap: 'topic', name: 'Write a page',         lag: 13},
  offsite: {gap: 'mentions', name: 'Get listed elsewhere',         lag: 16, brief: 'Ask to join the "best tools" lists that AI answers already cite, or publish a short video walkthrough.'}
};

/* ---------- simulation ---------- */
function rnd(key) {                       // stable 0..1 number from a string
  var h = 2166136261;
  for (var i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function clamp(x) { return Math.max(0, Math.min(.97, x)); }
function live(q, day, done) {             // the action on this question that has had time to work
  var a = done[q.id];
  return a && day >= a.day + KINDS[a.kind].lag ? a : null;
}
function answer(q, eng, day, done) {
  var key = q.id + eng.id + day, on = live(q, day, done), drift = day >= DRIFT.day ? DRIFT.add : 0;
  var p = q.dropDay && day >= q.dropDay ? q.dropTo : q.p;
  var named = rnd(key + 'us') < clamp((p + (on ? q.lift : 0) + drift) * eng.factor);
  var cite = on && on.kind === 'name' ? .1 : (q.cite || 0);
  var cited = named ? q.page || on ? rnd(key + 'c') < .55 : false : !!q.page && rnd(key + 'c') < cite;
  var wrong = named && !(on && on.kind === 'facts') && rnd(key + 'w') < (q.wrong || 0);
  var rivals = RIVALS.filter(function (r, i) { return rnd(key + r.id) < clamp((q.rivals[i] + drift) * eng.factor); });
  return {q: q, engine: eng, day: day, named: named, cited: cited, wrong: wrong, rivals: rivals};
}
function collect(day, done) {             // every answer logged up to and including this day
  var log = [];
  for (var d = 1; d <= day; d++) ENGINES.forEach(function (e) {
    if (d % e.every) return;
    QUESTIONS.forEach(function (q) { log.push(answer(q, e, d, done)); });
  });
  return log;
}

function checkNames(day) {                // asked once a week, last 28 days
  return NAMES.map(function (n) {
    var asked = 0, known = 0, right = 0;
    for (var d = 7; d <= day; d += 7) if (d > day - RULES.windowDays) ENGINES.forEach(function (e) {
      var key = n.id + e.id + d;
      asked++;
      if (rnd(key + 'k') < n.known) { known++; if (rnd(key + 'r') < n.right) right++; }
    });
    var k = pct(known, asked), r = pct(right, known);
    return {name: n, asked: asked, known: k, right: r,
      gap: k < 50 ? 'visibility' : r < 80 ? 'positioning' : n.searches < 50 ? 'demand' : null};
  });
}
/* How firmly rivals already hold the answer. A live version would use search data here. */
function difficulty(q) {
  var top = Math.max.apply(null, q.rivals);
  return top >= .6 ? 'Hard' : top >= .4 ? 'Medium' : 'Easy';
}

/* ---------- editing the question bank ---------- */
var STARTER = QUESTIONS.slice();
function plain(text) { return String(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }
/* Returns {question} or {error}. The simulated behaviour comes from the text, so it is stable. */
function addQuestion(f) {
  var text = String(f.text || '').replace(/\s+/g, ' ').trim(), key = plain(text);
  if (key.length < 8) return {error: 'Write the full question a buyer would ask.'};
  if (text.length > 140) return {error: 'Keep the question under 140 characters.'};
  if (key.split(' ').indexOf(plain(BRAND.name)) >= 0) return {error: 'Leave ' + BRAND.name + ' out. A question that names us will nearly always get us named.'};
  if (QUESTIONS.some(function (q) { return plain(q.text) === key; })) return {error: 'This question is already in the bank.'};
  if (TOPICS.indexOf(f.topic) < 0 || !Object.prototype.hasOwnProperty.call(SOURCES, f.source)) return {error: 'Choose a topic and a source.'};
  if (!Object.prototype.hasOwnProperty.call(INTENTS, f.intent) || !Object.prototype.hasOwnProperty.call(VALUES, f.value)) return {error: 'Choose what the person wants and the business value.'};
  var q = {
    id: 'u' + Math.floor(rnd(key) * 4294967296).toString(36), source: f.source, intent: f.intent, value: f.value, topic: f.topic, text: text,
    p: f.page ? .08 + rnd(key + 'p') * .3 : .03 + rnd(key + 'p') * .07, page: f.page ? 1 : 0, lift: .15 + rnd(key + 'l') * .2,
    rivals: RIVALS.map(function (r) { return .1 + rnd(key + r.id) * .5; })
  };
  if (f.control) q.control = 1;
  q.added = true;
  QUESTIONS.push(q);
  return {question: q};
}
/* Both groups need at least one question, or there is nothing to compare. */
function removeQuestion(id) {
  var q = QUESTIONS.filter(function (x) { return x.id === id; })[0];
  if (!q) return {error: 'That question is not in the bank.'};
  if (QUESTIONS.filter(function (x) { return !x.control === !q.control; }).length < 2) return {error: 'Keep at least one ' + (q.control ? 'control' : 'worked-on') + ' question, so there is something to compare.'};
  return {question: QUESTIONS.splice(QUESTIONS.indexOf(q), 1)[0]};
}
function resetQuestions() { QUESTIONS.splice.apply(QUESTIONS, [0, QUESTIONS.length].concat(STARTER)); }

/* ---------- scoring ---------- */
function pct(n, d) { return d ? 100 * n / d : 0; }
function between(log, from, to) { return log.filter(function (a) { return a.day >= from && a.day <= to; }); }
function rolling(log, day) { return between(log, day - RULES.windowDays + 1, day); }
function share(rows, test) { return pct(rows.filter(test).length, rows.length); }
function isNamed(a) { return a.named; }
function mentionRate(rows) { return share(rows, isNamed); }
function citationRate(rows) { return share(rows, function (a) { return a.cited; }); }
function worked(rows) { return rows.filter(function (a) { return !a.q.control; }); }
function control(rows) { return rows.filter(function (a) { return a.q.control; }); }
function shareOfVoice(rows) {
  var us = rows.filter(isNamed).length, all = us;
  var out = RIVALS.map(function (r) {
    var n = rows.filter(function (a) { return a.rivals.indexOf(r) >= 0; }).length; all += n;
    return {id: r.id, name: r.name, n: n};
  });
  out.push({id: 'us', name: BRAND.name, n: us});
  out.forEach(function (x) { x.pct = pct(x.n, all); });
  return out.sort(function (a, b) { return b.pct - a.pct; });
}
function lift(log, day) {                 // change since baseline: worked minus control
  var base = between(log, 1, RULES.baselineDays), now = rolling(log, day);
  var w = mentionRate(worked(now)) - mentionRate(worked(base));
  var c = mentionRate(control(now)) - mentionRate(control(base));
  return {worked: w, control: c, gap: w - c};
}
function verdict(log, day) {
  var l = lift(log, day);
  if (day < RULES.lastDay) return {label: 'Too early to call', lift: l};
  return {label: l.gap >= RULES.widen ? 'Widen it' : l.gap < RULES.stop ? 'Stop or rethink' : 'Run 30 more days', lift: l};
}

/* ---------- which action does a question need? First matching rule wins. ---------- */
function diagnose(q, log, day) {
  var rows = rolling(log, day).filter(function (a) { return a.q.id === q.id; });
  var rate = mentionRate(rows);
  var recent = mentionRate(rows.filter(function (a) { return a.day > day - 14; }));
  var before = mentionRate(rows.filter(function (a) { return a.day <= day - 14; }));
  var wrong = rows.filter(function (a) { return a.wrong; }).length;
  var ghost = share(rows, function (a) { return a.cited && !a.named; });
  var r = {q: q, rate: rate, kind: null, why: 'No rule triggered. Keep watching.', urgency: 0};
  function set(kind, why, urgency) { r.kind = kind; r.why = why; r.urgency = urgency; return r; }
  if (wrong >= RULES.wrongFacts) return set('facts', wrong + ' answers in the window describe us wrongly.', 400 + wrong);
  if (day >= RULES.windowDays && before - recent >= RULES.drop) return set('refresh', 'Mention rate fell from ' + Math.round(before) + '% to ' + Math.round(recent) + '% in 14 days.', 300 + before - recent);
  if (rate >= RULES.leaveAlone) { r.why = 'Named in ' + Math.round(rate) + '% of answers. Leave it alone.'; return r; }
  if (ghost >= RULES.citedNotNamed) return set('name', 'Our page is cited without our name in ' + Math.round(ghost) + '% of answers.', 200 + ghost);
  if (rate < RULES.low && q.article && q.intent === 'tool') return set('format', 'Named in ' + Math.round(rate) + '% of answers. We have an article, but people want a tool.', 150 + RULES.low - rate);
  if (rate < RULES.low && !q.page) return set('write', 'Named in ' + Math.round(rate) + '% of answers, and we have no page on it.', 100 + RULES.low - rate);
  if (rate < RULES.low) return set('offsite', 'Named in ' + Math.round(rate) + '% of answers. We have a page, but others are cited.', RULES.low - rate);
  return r;
}
/* A new page depends on what the person wants. Every other fix has one standard brief. */
function brief(r) { return KINDS[r.kind].brief || INTENTS[r.q.intent].make; }
function propose(log, day, done) {
  return QUESTIONS.filter(function (q) { return !q.control && !done[q.id]; })
    .map(function (q) { return diagnose(q, log, day); })
    .filter(function (r) { return r.kind; })
    .sort(function (a, b) { return b.urgency - a.urgency; })
    .slice(0, RULES.maxActions);
}

/* ---------- replay the pilot week by week ----------
   decisions: {'14:q3': 'yes' | 'no'}. Past weeks count as approved unless declined.
   The current week waits for a person. */
function run(day, decisions) {
  decisions = decisions || {};
  var done = {}, weeks = [], lastReport = Math.floor(day / 7) * 7;
  for (var w = RULES.baselineDays; w <= lastReport; w += 7) {
    var log = collect(w, done);
    var items = propose(log, w, done).map(function (r) {
      var key = w + ':' + r.q.id;
      r.key = key; r.day = w;
      r.status = decisions[key] === 'no' ? 'Declined' : decisions[key] === 'yes' || w < lastReport ? 'Approved' : 'Waiting';
      return r;
    });
    items.forEach(function (r) { if (r.status === 'Approved') done[r.q.id] = {day: w, kind: r.kind}; });
    weeks.push({day: w, items: items});
  }
  return {day: day, log: collect(day, done), done: done, weeks: weeks};
}
function series(log, day) {               // rolling rates for the chart, one point per day
  var out = [];
  for (var d = RULES.baselineDays; d <= day; d++) {
    var r = rolling(log, d);
    out.push({day: d, worked: mentionRate(worked(r)), control: mentionRate(control(r))});
  }
  return out;
}

var api = {RULES: RULES, BRAND: BRAND, RIVALS: RIVALS, ENGINES: ENGINES, QUESTIONS: QUESTIONS, KINDS: KINDS, GAPS: GAPS, SOURCES: SOURCES, TOPICS: TOPICS,
  INTENTS: INTENTS, VALUES: VALUES, NAMES: NAMES, checkNames: checkNames, difficulty: difficulty,
  addQuestion: addQuestion, removeQuestion: removeQuestion, resetQuestions: resetQuestions,
  run: run, collect: collect, series: series, rolling: rolling, between: between, mentionRate: mentionRate, citationRate: citationRate,
  worked: worked, control: control, shareOfVoice: shareOfVoice, lift: lift, verdict: verdict, diagnose: diagnose, brief: brief, propose: propose};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GEO = api;
})(typeof window !== 'undefined' ? window : this);
