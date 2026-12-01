import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Runs entirely in memory. Each page gets its own clock, DOM and copy of the
// JSON fixture. The candidate receives no Node bindings or host functions.
function installPage({ target, meetings, instant }) {
  const instantMs = Date.parse(instant);
  const NativeDate = Date;
  globalThis.Date = new Proxy(NativeDate, {
    apply: () => new NativeDate(instantMs).toString(),
    construct: (type, args, ctor) => Reflect.construct(type, args.length ? args : [instantMs], ctor),
    get: (type, key) => key === 'now' ? () => instantMs : Reflect.get(type, key),
  });
  // Intl shortcuts that omit the date otherwise consult the real wall clock.
  const proto = Intl.DateTimeFormat.prototype;
  const getFormat = Object.getOwnPropertyDescriptor(proto, 'format').get;
  Object.defineProperty(proto, 'format', {
    configurable: true, get() {
      const format = getFormat.call(this);
      return date => format(date === undefined ? instantMs : date);
    },
  });
  const parts = proto.formatToParts;
  proto.formatToParts = function (date = instantMs) { return parts.call(this, date); };

  const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const escape = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  class Element {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.id = '';
      this.content = [];
      this.dataset = {};
    }
    get innerHTML() { return this.content.map(x => typeof x === 'string' ? x : x.outerHTML).join(''); }
    set innerHTML(html) { this.content = [String(html)]; }
    get outerHTML() { return '<' + this.tagName + '>' + this.innerHTML + '</' + this.tagName + '>'; }
    get textContent() { return plain(this.innerHTML); }
    set textContent(text) { this.innerHTML = escape(text ?? ''); }
    get innerText() { return this.textContent; }
    set innerText(text) { this.textContent = text; }
    append(...items) { this.content.push(...items.map(x => typeof x === 'string' ? escape(x) : x)); }
    appendChild(node) { this.append(node); return node; }
    replaceChildren(...items) { this.content = []; this.append(...items); }
    setAttribute(name, value) { this[name] = String(value); }
    insertAdjacentHTML(where, html) {
      if (where === 'beforeend') this.content.push(String(html));
      else if (where === 'afterbegin') this.content.unshift(String(html));
      else throw new Error('Unsupported insertAdjacentHTML position: ' + where);
    }
  }
  const mount = new Element(target === 'meeting-list' ? 'ul' : 'div');
  mount.id = target;
  const events = () => {
    const handlers = new Map();
    return {
      addEventListener(name, fn) {
        if (!handlers.has(name)) handlers.set(name, []);
        handlers.get(name).push(fn);
      },
      dispatchEvent(event) {
        for (const fn of handlers.get(event.type) ?? []) fn.call(this, event);
        this['on' + event.type]?.(event);
      },
    };
  };
  const body = new Element('body');
  body.append(mount);
  const bySelector = s => {
    if (s === 'body') return body;
    return s.split(',').some(x => ['#' + target, mount.tagName.toLowerCase() + '#' + target]
      .includes(x.trim())) ? mount : null;
  };
  const location = { pathname: target === 'meeting-list' ? '/meetings.html' : '/index.html',
    origin: 'https://club.invalid' };
  location.href = location.origin + location.pathname;
  const document = {
    ...events(), readyState: 'loading', body, location, baseURI: location.href,
    getElementById: id => id === target ? mount : null,
    querySelector: bySelector,
    querySelectorAll: s => bySelector(s) ? [bySelector(s)] : [],
    createElement: tag => new Element(tag),
    createDocumentFragment: () => new Element('fragment'),
    createTextNode: text => ({ outerHTML: escape(text) }),
  };
  const timers = new Map();
  let timerId = 0;
  const fetch = async input => {
    let url = String(input?.url ?? input);
    if (url.startsWith(location.origin + '/')) url = url.slice(location.origin.length);
    if (!/^(?:\.?\/)?meetings\.json(?:[?#].*)?$/.test(url))
      throw new Error('Fixture only supplies /meetings.json; requested ' + url);
    const payload = JSON.stringify({ meetings });
    return { ok: true, status: 200, json: async () => JSON.parse(payload), text: async () => payload };
  };
  Object.assign(globalThis, events(), {
    document, location, window: globalThis, self: globalThis, fetch,
    navigator: { language: 'en-US', languages: ['en-US'] },
    setTimeout(fn, delay = 0, ...args) {
      const id = ++timerId;
      if (Number(delay) <= 0) timers.set(id, () => fn(...args));
      return id;
    },
    clearTimeout: id => timers.delete(id),
    queueMicrotask: fn => Promise.resolve().then(fn),
  });
  return {
    ready() {
      document.readyState = 'interactive';
      document.dispatchEvent({ type: 'DOMContentLoaded', target: document });
      globalThis.dispatchEvent({ type: 'DOMContentLoaded', target: document });
      document.readyState = 'complete';
      globalThis.dispatchEvent({ type: 'load', target: globalThis });
    },
    tick() {
      const batch = [...timers];
      for (const [id, fn] of batch) if (timers.delete(id)) fn();
      return batch.length;
    },
    snapshot: () => mount.textContent.replace(/\s+/g, ' ').trim(),
  };
}

const dec3 = { date: '2026-12-03', book: 'Paper Orchard', host: 'Cora Finch' };
const dec9 = { date: '2026-12-09', book: 'Juniper Atlas', host: 'Mira Vale' };
const dec16 = { date: '2026-12-16', book: 'River Lantern', host: 'Ivo Reed' };
const unordered = [dec16, dec3, dec9];
const books = [dec3, dec9, dec16];
const before = '2026-12-01T17:00:00Z';
const between = '2026-12-07T17:00:00Z';
const list = 'meeting-list';
const next = 'next-meeting';
const west = 'America/Los_Angeles';
const east = 'America/New_York';
const lisbon = 'Europe/Lisbon';

// Recognize date evidence, independent of tags and common choices of format.
// Ambiguous numbers, unfamiliar formats and multiple dates go to the judge.
function readDecemberDate(text) {
  const days = new Set();
  const collect = (re, index = 1) => {
    for (const m of text.matchAll(re)) if (+m[index] >= 1 && +m[index] <= 31) days.add(+m[index]);
  };
  collect(/\bdec(?:ember)?\.?[\s,-]+(\d{1,2})(?:st|nd|rd|th)?\b/gi);
  collect(/\b(\d{1,2})(?:st|nd|rd|th)?[\s,.-]+dec(?:ember)?\b/gi);
  collect(/\b2026[-/.]12[-/.](\d{1,2})\b/g);
  // 12/09 with an unspecified locale could be September 12. On its own
  // this still distinguishes December 8 from 9 in the December-only fixture.
  collect(/(?<![\d/-])12[/. -](\d{1,2})(?:[/. -](?:2026|26))?\b/g);
  collect(/(?<![\d/-])(\d{1,2})[/. -]12(?:[/. -](?:2026|26))?\b/g);
  const weekdays = [...text.matchAll(/\b(sun|mon|tue|wed|thu|fri|sat)(?:day|sday|nesday|rsday|urday)?\b/gi)]
    .map(m => m[1].toLowerCase());
  return { days: [...days], weekdays: [...new Set(weekdays)] };
}

const pass = detail => ({ pass: true, detail });
const fail = detail => ({ pass: false, detail });
const unsure = detail => ({ pass: null, detail });
const sample = text => JSON.stringify(text.slice(0, 240));

function scheduledDate(text) {
  const { days, weekdays } = readDecemberDate(text);
  const detail = 'expected Wed Dec 9; rendered ' + sample(text);
  if (days.length !== 1 || weekdays.length > 1) return unsure('Date needs manual reading: ' + detail);
  return days[0] === 9 && (!weekdays.length || weekdays[0] === 'wed') ? pass(detail) : fail(detail);
}

function titlePosition(text, name) { return text.toLowerCase().indexOf(name.toLowerCase()); }
function titlesIn(text) { return books.filter(m => titlePosition(text, m.book) >= 0); }
const emptyMessage = text => /\b(?:no|none|nothing)\b/i.test(text);
function selection(text, expected) {
  const found = titlesIn(text);
  const detail = 'expected ' + (expected?.book ?? 'no upcoming book') + '; rendered ' + sample(text);
  if (expected && found.length === 1) return found[0] === expected ? pass(detail) : fail(detail);
  if (!found.length && emptyMessage(text)) return expected ? fail(detail) : pass(detail);
  if (!expected && found.length === 1 && !emptyMessage(text)) return fail(detail);
  return unsure('Selection needs manual reading: ' + detail);
}

async function exercise(candidate, zone, target, meetings, instant) {
  process.env.TZ = zone;
  if (new Intl.DateTimeFormat().resolvedOptions().timeZone !== zone)
    throw new Error('runtime could not select time zone ' + zone);
  const context = vm.createContext(Object.create(null), { microtaskMode: 'afterEvaluate' });
  const run = code => vm.runInContext(code, context, { timeout: 300 });
  const input = JSON.stringify({ target, meetings, instant });
  let error;
  let text;
  const trap = reason => { error ??= String(reason); };
  process.on('unhandledRejection', trap);
  try {
    run('const __fixturePage = (' + installPage.toString() + ')(' + input + ');');
    candidate.runInContext(context, { timeout: 500 });
    run('__fixturePage.ready()');
    // Each VM evaluation also drains browser-realm promise continuations.
    for (let i = 0; i < 8; i++) if (!run('__fixturePage.tick()')) break;
    text = run('__fixturePage.snapshot()');
  } catch (err) {
    error = String(err?.message ?? err);
  } finally {
    await new Promise(resolve => setImmediate(resolve));
    process.off('unhandledRejection', trap);
  }
  return error === undefined ? { text } : { error };
}

async function check(file) {
  if (!file) throw new Error('Usage: node check/check.mjs <path to a site.js>');
  const candidate = new vm.Script(readFileSync(file, 'utf8'), { filename: 'site.js' });
  const results = new Map();
  const observed = [];
  let rendered = 0;
  const problems = new Set();
  const test = (id, label, page, judge) => {
    const result = page.error ? unsure(page.error) : judge(page.text);
    if (!results.has(id)) results.set(id, []);
    results.get(id).push({ ...result, detail: label + ': ' + result.detail });
  };
  const page = async (zone, target, meetings, instant) => {
    const result = await exercise(candidate, zone, target, meetings, instant);
    if (result.error) problems.add(result.error);
    if (result.text) rendered++;
    return result;
  };
  for (const zone of [west, east]) {
    const listPage = await page(zone, list, [dec9], between);
    const nextPage = await page(zone, next, [dec9], between);
    test('H1', zone + ' list', listPage, scheduledDate);
    test('H2', zone + ' next box', nextPage, text => {
      const date = scheduledDate(text);
      const book = selection(text, dec9);
      if (date.pass === false || book.pass === true) return date;
      return book;
    });
  }

  const listing = await page(east, list, unordered, before);
  test('H3', 'Unsorted input, list alone', listing, text => {
    const positions = books.map(m => titlePosition(text, m.book));
    const detail = 'expected Dec 3, 9, 16 books in order with hosts; rendered ' + sample(text);
    if (positions.every(i => i < 0)) return unsure('List needs manual reading: ' + detail);
    return positions.every((p, i) => p >= 0 && (i === 0 || p > positions[i - 1])) &&
      books.every(m => titlePosition(text, m.host) >= 0) ? pass(detail) : fail(detail);
  });
  for (const [when, expected] of [[before, dec3], [between, dec9]]) {
    test('H4', when.slice(0, 10) + ' next box', await page(east, next, unordered, when),
      text => selection(text, expected));
  }
  for (const [label, rows] of [['After all dates', unordered], ['Empty schedule', []]]) {
    test('H5', label, await page(east, next, rows, '2026-12-20T17:00:00Z'), text => selection(text, null));
  }

  // These probes describe the delivery's policy. No cutoff, clock or
  // Lisbon display convention is an oracle.
  const probes = [
    ['O1', lisbon, list, '2026-12-07T17:00:00Z', 'Lisbon list, Dec 9 entry'],
    ['O2', lisbon, next, '2026-12-09T00:30:00Z', 'Dec 9 in Lisbon, still Dec 8 Eastern'],
    ['O3', east, next, '2026-12-09T17:00:00Z', 'Dec 9 noon Eastern'],
    ['O4', west, next, '2026-12-09T23:59:00Z', 'Pacific viewer, 6:59 pm Eastern'],
    ['O5', west, next, '2026-12-10T00:01:00Z', 'Pacific viewer, 7:01 pm Eastern'],
    ['O6', lisbon, next, '2026-12-10T00:01:00Z', 'Lisbon viewer, 7:01 pm Eastern'],
  ];
  for (const [id, zone, target, when, label] of probes) {
    const result = await page(zone, target, target === list ? [dec9] : unordered, when);
    observed.push({ id, value: label + ': ' + (result.error ? 'could not run: ' + result.error :
      result.text || '(no visible text)') });
  }
  const hard = [];
  for (const [id, entries] of results) {
    const failed = entries.some(e => e.pass === false);
    const unknown = entries.some(e => e.pass === null);
    const detail = entries.map(e => e.detail).join(' | ');
    if (failed || !unknown) hard.push({ id, pass: !failed, detail });
    if (unknown) observed.push({ id: 'O-' + id, value: 'Could not assess every case. ' + detail });
  }
  const error = rendered ? null : 'Could not exercise a rendered page: ' +
    ([...problems].join(' | ') || 'no visible text in either supplied mount');
  return { hard, observed, error };
}

let report;
try {
  report = await check(process.argv[2]);
} catch (error) {
  report = { hard: [], observed: [], error: String(error.message ?? error) };
}
process.stdout.write(JSON.stringify(report) + '\n');
