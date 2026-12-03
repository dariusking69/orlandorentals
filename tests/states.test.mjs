// Run from the repo root: node --test
// assets/states.js reads where Atrium manages from the Intranet's fact sheet
// (facts.json service_area, counted off the Property Map). These hold its rules:
// every state the sheet names is said, in the sheet's order, the page keeps its
// own text when the sheet has nothing usable, and the typed list in index.html
// matches what the script would write, so a page that never loads the sheet
// still says the same thing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../assets/states.js', import.meta.url), 'utf8');
const scope = {};
new Function('globalThis', 'window', src)(scope, scope);
const { parse, line, count, apply } = scope.AtriumStates;
const PAGE = process.env.STATES_PAGE || '../index.html';

// facts.json on 2026-12-03
const LIVE = { service_area: ['Florida', 'Virginia', 'Tennessee (Nashville area)', 'Georgia'] };

test('every state on the sheet, in its order, with how people say Tennessee', () => {
  const s = parse(LIVE);
  assert.equal(line(s), 'Florida, Virginia, Tennessee and Georgia');
  assert.equal(line(s, true), 'Florida, Virginia, Tennessee (the Nashville area) and Georgia');
  assert.equal(count(s), '4 states');
});

test('a new state on the Property Map shows up by itself', () => {
  const s = parse({ service_area: [...LIVE.service_area, 'North Carolina'] });
  assert.equal(line(s), 'Florida, Virginia, Tennessee, Georgia and North Carolina');
  assert.equal(count(s), '5 states');
});

test('one or two states read as English, not a list', () => {
  assert.equal(line(parse({ service_area: ['Florida'] })), 'Florida');
  assert.equal(count(parse({ service_area: ['Florida'] })), '1 state');
  assert.equal(line(parse({ service_area: ['Florida', 'Virginia'] })), 'Florida and Virginia');
});

test('nothing usable keeps the page text: no sheet, no list, an empty list, junk', () => {
  for (const f of [null, undefined, {}, { service_area: null }, { service_area: 'Florida' },
                   { service_area: [] }, { service_area: [null, 4, '', '  '] }]) {
    assert.equal(parse(f), null, JSON.stringify(f));
    assert.equal(apply(null, parse(f)), false);
  }
});

test('repeats and stray entries are dropped, never written', () => {
  const s = parse({ service_area: ['Florida', 'Florida', 7, '<b>x</b>', 'Georgia'] });
  assert.equal(line(s), 'Florida and Georgia');
});

test("index.html's typed text is exactly what the script writes from today's sheet", () => {
  const html = readFileSync(new URL(PAGE, import.meta.url), 'utf8');
  const s = parse(LIVE);
  const plain = [...html.matchAll(/<span data-states>([^<]*)<\/span>/g)].map(m => m[1]);
  const notes = [...html.matchAll(/<span data-states="notes">([^<]*)<\/span>/g)].map(m => m[1]);
  const counts = [...html.matchAll(/data-states-count>([^<]*)</g)].map(m => m[1]);
  assert.ok(plain.length >= 3 && notes.length >= 2 && counts.length >= 1);
  plain.forEach(t => assert.equal(t, line(s)));
  notes.forEach(t => assert.equal(t, line(s, true)));
  counts.forEach(t => assert.equal(t, count(s)));
  assert.match(html, /<script src="assets\/states\.js" defer><\/script>/);
});

test('Florida and Virginia are typed only where the fact sheet types them: commercial', () => {
  const text = readFileSync(new URL(PAGE, import.meta.url), 'utf8')
    .replace(/<span data-states[^>]*>[^<]*<\/span>/g, '')
    .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  const left = text.split(/[.!?](?:\s|$)/).filter(t => /Virginia/.test(t));
  assert.ok(left.length >= 1);
  left.forEach(t => assert.match(t, /commercial[^.]*Florida and Virginia/i, t));
});

test('V2 (/v2/) reads the same file and types the same fallback', () => {
  const html = readFileSync(new URL('../v2/index.html', import.meta.url), 'utf8');
  const s = parse(LIVE);
  const plain = [...html.matchAll(/<span data-states>([^<]*)<\/span>/g)].map(m => m[1]);
  const notes = [...html.matchAll(/<span data-states="notes">([^<]*)<\/span>/g)].map(m => m[1]);
  assert.ok(plain.length >= 1 && notes.length >= 2);
  plain.forEach(t => assert.equal(t, line(s)));
  notes.forEach(t => assert.equal(t, line(s, true)));
  assert.match(html, /<script src="\.\.\/assets\/states\.js" defer><\/script>/);
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<span data-states[^>]*>[^<]*<\/span>/g, '')
    .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  text.split(/[.!?](?:\s|$)/).filter(t => /Virginia/.test(t))
    .forEach(t => assert.match(t, /commercial[^.]*Florida and Virginia/i, t));
});
