// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const G = require('../engine.js');

function declineAll(day) {
  const dec = {};
  for (let i = 0; i < 10; i++) G.run(day, dec).weeks.forEach(w => w.items.forEach(a => { dec[a.key] = 'no'; }));
  return dec;
}
const fake = (q, n, f) => Array.from({length: n}, (_, i) => Object.assign(
  {q, engine: G.ENGINES[0], day: 14 - (i % 14), named: false, cited: false, wrong: false, rivals: []}, f(i)));
const q = (page) => ({id: 'x', page});

test('the same inputs always give the same answers', () => {
  assert.deepStrictEqual(G.run(40).log, G.run(40).log);
});
test('nothing is proposed before the baseline ends', () => {
  assert.strictEqual(G.run(14).weeks[0].day, 14);
});
test('control questions are never proposed', () => {
  G.run(60).weeks.forEach(w => w.items.forEach(i => assert.ok(!i.q.control)));
});
test('each report has at most three actions', () => {
  G.run(60, declineAll(60)).weeks.forEach(w => assert.ok(w.items.length <= 3));
});
test('the latest week waits for a person and changes nothing until approved', () => {
  const s = G.run(28);
  const last = s.weeks[s.weeks.length - 1];
  assert.ok(last.items.length > 0);
  last.items.forEach(i => { assert.strictEqual(i.status, 'Waiting'); assert.ok(!s.done[i.q.id]); });
});
test('with every action declined there is no lift over the control group', () => {
  const s = G.run(60, declineAll(60));
  assert.deepStrictEqual(s.done, {});
  assert.strictEqual(G.verdict(s.log, 60).label, 'Stop or rethink');
});
test('no verdict before day 60', () => {
  assert.strictEqual(G.verdict(G.run(59).log, 59).label, 'Too early to call');
});
test('Perplexity is asked weekly, the others daily', () => {
  const log = G.run(28).log, n = id => log.filter(a => a.engine.id === id).length / G.QUESTIONS.length;
  assert.deepStrictEqual([n('chatgpt'), n('aimode'), n('perplexity')], [28, 28, 4]);
});
test('action rules', () => {
  const kind = (question, rows) => G.diagnose(question, rows, 14).kind;
  assert.strictEqual(kind(q(1), fake(q(1), 20, i => ({named: true, wrong: i < 3}))), 'facts');
  assert.strictEqual(kind(q(1), fake(q(1), 20, i => ({cited: i < 5}))), 'name');
  assert.strictEqual(kind(q(0), fake(q(0), 20, () => ({}))), 'write');
  assert.strictEqual(kind(q(1), fake(q(1), 20, () => ({}))), 'offsite');
  assert.strictEqual(kind(q(1), fake(q(1), 20, () => ({named: true}))), null);
});
test('a falling mention rate triggers a refresh', () => {
  const rows = fake(q(1), 28, i => ({day: i + 1, named: i < 14}));
  assert.strictEqual(G.diagnose(q(1), rows, 28).kind, 'refresh');
});

const form = extra => Object.assign({text: 'How do I count sugar bags quickly?', topic: 'Waste', source: 'sales', intent: 'tool', value: 'high'}, extra);
test('every starter question has a source, and every topic has a control question', () => {
  G.QUESTIONS.forEach(x => assert.ok(G.SOURCES[x.source] && G.INTENTS[x.intent] && G.VALUES[x.value], x.id));
  G.TOPICS.forEach(t => assert.ok(G.QUESTIONS.some(x => x.topic === t && x.control), t));
});
test('an added question is tracked, and reset removes it', () => {
  const n = G.QUESTIONS.length, {question} = G.addQuestion(form());
  assert.ok(G.run(14).log.some(a => a.q.id === question.id));
  G.resetQuestions();
  assert.strictEqual(G.QUESTIONS.length, n);
});
test('bad questions are refused', () => {
  assert.match(G.addQuestion(form({text: '  '})).error, /full question/);
  assert.match(G.addQuestion(form({text: 'Is Quillstock any good?'})).error, /Leave Quillstock out/);
  assert.match(G.addQuestion(form({text: G.QUESTIONS[0].text.toUpperCase()})).error, /already/);
  assert.match(G.addQuestion(form({topic: '<b>'})).error, /topic/);
});
test('the last question in a group cannot be deleted', () => {
  const ids = G.QUESTIONS.filter(x => x.control).map(x => x.id);
  const last = ids.pop();
  ids.forEach(id => assert.ok(G.removeQuestion(id).question));
  assert.match(G.removeQuestion(last).error, /at least one control/);
  G.resetQuestions();
});
test('name questions never enter the answer log', () => {
  const ids = new Set(G.run(60).log.map(a => a.q.id));
  G.NAMES.forEach(n => assert.ok(!ids.has(n.id)));
  assert.strictEqual(G.checkNames(60)[0].asked, 12);
});
test('fixing existing pages comes before new pages, and new pages before other sites', () => {
  const order = ['facts', 'refresh', 'name', 'format', 'write', 'offsite'];
  G.run(60).weeks.forEach(w => {
    const at = w.items.map(i => order.indexOf(i.kind));
    assert.deepStrictEqual(at, at.slice().sort());
  });
});
test('the brief for a new page depends on what the person wants', () => {
  assert.match(G.brief({kind: 'write', q: {intent: 'tool'}}), /calculator/);
  assert.match(G.brief({kind: 'write', q: {intent: 'choose'}}), /narrow case/);
});
test('every fix and every name gap belongs to one of the six gaps', () => {
  const used = new Set(Object.values(G.KINDS).map(k => k.gap).concat(G.checkNames(38).map(c => c.gap).filter(Boolean)));
  assert.deepStrictEqual([...used].sort(), Object.keys(G.GAPS).sort());
});
