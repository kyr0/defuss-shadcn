// dist/components/ws-practice/ws-practice.js
var __df$core = globalThis.df$;
var __df$shared = __df$core && __df$core.shadcn && __df$core.shadcn.shared;
if (!__df$shared || __df$shared.abi !== "0.10.5") {
  throw new Error("defuss-shadcn: runtime incomplete; load core before component scripts, or load all alone");
}
var { defussGlobals, defussQuery, componentState, bindComponent, persisted, textLocale, viewPersistence } = __df$shared;
var df$ = defussGlobals();
var dfDollar = defussQuery();
var wsPracticeStates = ["default", "checked", "solution"];
var $$ = (root, selector) => dfDollar(root).find(selector).toArray();
var $1 = (root, selector) => $$(root, selector)[0];
var make = (markup) => dfDollar(markup).get(0);
var runtimeOf = (el) => el._wsPractice;
var textOf = (el) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
var round = (n) => Math.round(n * 10) / 10;
var WORDS = {
  de: {
    bar: "Übung",
    check: "Prüfen",
    solve: "Lösung zeigen",
    hide: "Lösung ausblenden",
    reset: "Neu beginnen",
    sure: "Alles löschen?",
    score: "{a} von {b} richtig",
    done: "Alles richtig!",
    solved: "{a} von {b} gelöst",
    right: "richtig",
    close: "fast richtig",
    wrong: "falsch",
    missing: "fehlt",
    gap: "Lücke",
    box: "Kästchen",
    line: "Zeile",
    text: "Dein Text",
    word: "1 Wort",
    words: "{a} Wörter",
    list: "Zum Auswählen",
    linked: "verbunden mit {a}",
    undo: "Letzten Strich löschen",
    clear: "Zeichnung löschen",
    draw: "Zeichenfläche. Pfeiltasten bewegen den Stift, die Leertaste setzt ihn auf und hebt ihn ab.",
    cross: "Bild zum Ankreuzen. Pfeiltasten bewegen die Markierung, die Eingabetaste setzt ein Kreuz."
  },
  en: {
    bar: "Exercise",
    check: "Check",
    solve: "Show solution",
    hide: "Hide solution",
    reset: "Start over",
    sure: "Delete everything?",
    score: "{a} of {b} right",
    done: "All right!",
    solved: "{a} of {b} solved",
    right: "right",
    close: "almost right",
    wrong: "wrong",
    missing: "missing",
    gap: "Gap",
    box: "Box",
    line: "Line",
    text: "Your text",
    word: "1 word",
    words: "{a} words",
    list: "To choose from",
    linked: "connected to {a}",
    undo: "Remove the last stroke",
    clear: "Remove the drawing",
    draw: "Drawing area. Arrow keys move the pen, Space puts it down and lifts it.",
    cross: "Picture to mark. Arrow keys move the pointer, Enter sets a cross."
  }
};
var wordsOf = (el) => textLocale(el).startsWith("de") ? WORDS.de : WORDS.en;
var fill = (s, a, b = "") => s.replace("{a}", () => String(a)).replace("{b}", () => String(b));
var plain = (s) => s.normalize("NFC").replace(/[\u2018\u2019\u201a]/g, "'").replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...").replace(/\s+/g, " ").trim();
var UMLAUT = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };
var loose = (s) => plain(s).toLowerCase().replace(/[äöüß]/g, (c) => UMLAUT[c]).replace(/[.,!?;:'"-]/g, "").replace(/\s+/g, " ").trim();
var alike = (a, b) => (loose(a) || plain(a)) === (loose(b) || plain(b));
function compareText(expected, answer) {
  const a = plain(answer);
  if (!a)
    return "missing";
  if (expected.some((e) => plain(e) === a))
    return "right";
  return expected.some((e) => alike(e, a)) ? "close" : "wrong";
}
var SVG_NS = "http://www.w3.org/2000/svg";
var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function strokesOf(d) {
  return d.split("M").slice(1).map((s) => {
    const n = (s.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    return Array.from({ length: n.length >> 1 }, (_, i) => ({ x: n[i * 2], y: n[i * 2 + 1] }));
  }).filter((s) => s.length > 0);
}
var pathOf = (strokes) => strokes.map((s) => "M" + (s.length === 1 ? [s[0], s[0]] : s).map((p) => `${round(p.x)} ${round(p.y)}`).join("L")).join("");
function resample(strokes, step) {
  return strokes.map((s) => {
    const out = [s[0]];
    for (let i = 1;i < s.length; i++) {
      const length = dist(s[i - 1], s[i]);
      const n = Math.ceil(length / step);
      for (let k = 1;k <= n; k++)
        out.push({
          x: s[i - 1].x + (s[i].x - s[i - 1].x) * k / n,
          y: s[i - 1].y + (s[i].y - s[i - 1].y) * k / n
        });
    }
    return out;
  });
}
var samples = new Map;
function samplePath(d, step) {
  const key = `${step}|${d}`;
  const known = samples.get(key);
  if (known)
    return known;
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  const n = clamp(Math.ceil(length / step), 1, 4000);
  const runs = [];
  let last = null;
  for (let i = 0;i <= n; i++) {
    const at = path.getPointAtLength(length * i / n);
    const p = { x: at.x, y: at.y };
    if (!last || dist(last, p) > length / n * 1.5 + 0.01)
      runs.push([]);
    runs[runs.length - 1].push(p);
    last = p;
  }
  samples.set(key, runs);
  return runs;
}
function apart(runs, others, tolerance) {
  let near = 0;
  let all = 0;
  let sum = 0;
  const rest = [];
  for (const run of runs) {
    let open = null;
    for (const p of run) {
      let best = Infinity;
      for (const o of others)
        best = Math.min(best, (o.x - p.x) ** 2 + (o.y - p.y) ** 2);
      const d = Math.sqrt(best);
      all++;
      sum += d;
      if (d <= tolerance) {
        near++;
        open = null;
      } else {
        if (!open)
          rest.push(open = []);
        open.push(p);
      }
    }
  }
  return { near, all, sum, rest: pathOf(rest) };
}
function traceScore(expected, drawn, options = {}) {
  const size = options.size ?? 100;
  const tolerance = (options.tolerance ?? 6) / 100 * size;
  const step = size / 100;
  const path = samplePath(expected, step);
  const ink = resample(strokesOf(drawn), step);
  const inkPoints = ink.flat();
  if (!inkPoints.length || !path.length)
    return { percent: 0, coverage: 0, accuracy: 0, deviation: 0, missed: pathOf(path), stray: "" };
  const covered = apart(path, inkPoints, tolerance);
  const kept = apart(ink, path.flat(), tolerance);
  const coverage = covered.near / covered.all;
  const accuracy = kept.near / kept.all;
  return {
    percent: Math.round(Math.min(coverage, accuracy) * 100),
    coverage,
    accuracy,
    deviation: kept.sum / kept.all,
    missed: covered.rest,
    stray: kept.rest
  };
}
var SHAPES = "path, circle, ellipse, line, polyline, polygon, rect";
function shapePath(el) {
  const n = (name) => Number(el.getAttribute(name)) || 0;
  const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
  switch (el.localName) {
    case "circle":
      return oval(n("cx"), n("cy"), n("r"), n("r"));
    case "ellipse":
      return oval(n("cx"), n("cy"), n("rx"), n("ry"));
    case "line":
      return `M${n("x1")} ${n("y1")}L${n("x2")} ${n("y2")}`;
    case "rect":
      return `M${n("x")} ${n("y")}h${n("width")}v${n("height")}h${-n("width")}Z`;
    case "polyline":
    case "polygon":
      return `M${(el.getAttribute("points") ?? "").trim()}${el.localName === "polygon" ? "Z" : ""}`;
    default:
      return (el.getAttribute("d") ?? "").trim().replace(/^m\s*(-?[\d.]+(?:e-?\d+)?)[\s,]*(-?[\d.]+(?:e-?\d+)?)\s*,?\s*(?=(.?))/i, (all, x, y, then) => all[0] === "M" ? all : `M${x} ${y}${/[-\d.]/.test(then) ? "l" : ""}`);
  }
}
function viewBoxOf(svg) {
  const v = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
  return v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0 ? { x: v[0], y: v[1], w: v[2], h: v[3] } : { x: 0, y: 0, w: 100, h: 100 };
}
var numberAttr = (el, name, fallback) => {
  const v = Number(el.getAttribute(name) || NaN);
  return Number.isFinite(v) && v > 0 ? v : fallback;
};
var answersOf = (el, name) => {
  const main = el.getAttribute(name);
  if (!main)
    return [];
  return [main, ...(el.getAttribute("data-accept") ?? "").split("|").filter(Boolean)];
};
var keyOf = (li) => textOf($1(li, ".ws-matching-key")) || textOf(li);
var pointsOf = (value) => value.split(" ").filter(Boolean).map((p) => p.split(",").map(Number)).map(([x, y]) => ({ x, y }));
function scan(root) {
  const fields = [];
  const count = {};
  const add = (kind, host, expected = [], options = []) => {
    count[kind] = (count[kind] ?? 0) + 1;
    fields.push({ id: `${kind}-${count[kind]}`, kind, host, expected, options });
  };
  const self = (selector) => [
    ...root.matches(selector) ? [root] : [],
    ...$$(root, selector)
  ];
  for (const el of self(".ws-gap:not([data-example])"))
    add("gap", el, answersOf(el, "data-solution"));
  for (const el of self(".ws-answer-box:not([data-example])"))
    add("box", el, answersOf(el, "data-key"));
  for (const el of $$(root, ".worksheet-fields dd"))
    if (!el.childElementCount && !textOf(el))
      add("note", el);
  for (const block of self(".ws-write-lines")) {
    const lines = Array.from(block.children);
    const open = lines.filter((l) => !l.hasAttribute("data-example"));
    if (!open.length)
      continue;
    if (lines.length === 1 || block.dataset.variant === "school" || open.every((l) => l.hasAttribute("data-solution")))
      open.forEach((l) => add("line", l, answersOf(l, "data-solution")));
    else if (open.length === lines.length) {
      const solved = open.map((l) => l.getAttribute("data-solution") ?? "").filter(Boolean);
      add("text", block, solved.length ? [solved.join(" ")] : []);
    } else
      open.forEach((l) => add("line", l, answersOf(l, "data-solution")));
  }
  const groups = new Map;
  for (const label of self(".ws-choice")) {
    const input = $1(label, "input");
    if (!input)
      continue;
    const key = input.name ? `${input.type} ${input.name}` : label.closest("fieldset, tr, ul, ol") ?? root;
    groups.set(key, [...groups.get(key) ?? [], label]);
  }
  for (const labels of groups.values()) {
    const radio = $1(labels[0], "input").type === "radio";
    const open = radio ? labels.some((l) => l.hasAttribute("data-example")) ? [] : labels : labels.filter((l) => !l.hasAttribute("data-example"));
    if (open.length)
      add("choice", open[0], open.flatMap((l, i) => l.hasAttribute("data-correct") ? [String(i)] : []), open);
  }
  for (const el of self(".ws-face-scale"))
    add("face", el, [], $$(el, "label"));
  for (const m of self(".ws-matching")) {
    if ($1(m, ".ws-matching-answers .ws-answer-box"))
      continue;
    const left = $$(m, ".ws-matching-left > li");
    const solved = left.find((l) => l.hasAttribute("data-example")) ?? ($1(m, ".ws-matching-example") ? left[0] : null);
    for (const li of left)
      if (li !== solved)
        add("match", li, answersOf(li, "data-key"));
  }
  for (const el of self(".ws-picture")) {
    const marks = $$(el, ".ws-picture-mark:not([data-example])");
    if (marks.length)
      add("picture", el, marks.map((m) => `${parseFloat(m.style.getPropertyValue("--ws-picture-x")) || 50},${parseFloat(m.style.getPropertyValue("--ws-picture-y")) || 50}`));
  }
  for (const el of self(".ws-trace")) {
    const svg = $1(el, "svg");
    if (!svg)
      continue;
    const d = $$(svg, SHAPES).filter((s) => !s.closest("[data-decor], [data-ce-chrome], defs")).map(shapePath).join("");
    add("trace", el, d ? [d] : []);
  }
  for (const li of $$(root, ".ws-draw-grid-cells > li"))
    if (!$1(li, ".ws-trace"))
      add("draw", li);
  return fields;
}
function hits(field, value) {
  const reach = numberAttr(field.host, "data-tolerance", 8);
  const open = field.expected.map((e) => pointsOf(e)[0]);
  const stray = pointsOf(value).map((p) => {
    const near = open.map((o, i) => ({ i, d: o ? Math.hypot(o.x - p.x, (o.y - p.y) * 0.75) : Infinity })).sort((a, b) => a.d - b.d)[0];
    if (!near || near.d > reach)
      return true;
    open[near.i] = undefined;
    return false;
  });
  return { found: open.filter((o) => !o).length, stray };
}
function gradeOf(field, value) {
  if (!field.expected.length)
    return null;
  const one = (result) => ({ result, got: result === "right" ? 1 : 0, of: 1 });
  switch (field.kind) {
    case "box":
      return one(!value.trim() ? "missing" : field.expected.some((e) => alike(e, value)) ? "right" : "wrong");
    case "match":
      return one(field.expected.includes(value) ? "right" : value ? "wrong" : "missing");
    case "choice": {
      const chosen = value.split(",").filter(Boolean);
      const right = chosen.filter((c) => field.expected.includes(c)).length;
      const got = Math.max(0, right - (chosen.length - right));
      const of = field.expected.length;
      return { got, of, result: !chosen.length ? "missing" : got === of ? "right" : got ? "close" : "wrong" };
    }
    case "picture": {
      const { found, stray } = hits(field, value);
      const got = Math.max(0, found - stray.filter(Boolean).length);
      const of = field.expected.length;
      return { got, of, result: !stray.length ? "missing" : got === of ? "right" : got ? "close" : "wrong" };
    }
    case "trace": {
      const box = viewBoxOf($1(field.host, "svg"));
      const pass = numberAttr(field.host, "data-pass", 65);
      const trace = traceScore(field.expected[0], value, {
        size: Math.min(box.w, box.h),
        tolerance: numberAttr(field.host, "data-tolerance", 6)
      });
      const result = !value ? "missing" : trace.percent >= pass ? "right" : trace.percent >= pass - 5 ? "close" : "wrong";
      return { ...one(result), trace };
    }
    default:
      return one(compareText(field.expected, value));
  }
}
var exerciseOf = (root, el) => {
  const section = el.closest("section");
  return section && root.contains(section) ? section : root;
};
var isText = (f) => f.kind === "gap" || f.kind === "box" || f.kind === "line" || f.kind === "text";
function servedBy(root, fields, list) {
  const item = list.classList.contains("ws-tiles") ? list.parentElement ?? root : exerciseOf(root, list);
  const inItem = fields.filter((f) => isText(f) && item.contains(f.host));
  if (list.classList.contains("ws-tiles"))
    return inItem.filter((f) => f.kind === "line" || f.kind === "text").slice(0, 1);
  return inItem.filter((f) => f.kind !== "box");
}
function wordsIn(sentence, words) {
  let rest = ` ${plain(sentence).toLowerCase()} `;
  const found = [];
  const order = words.map((w, i) => ({ i, w: plain(w).toLowerCase() })).sort((a, b) => b.w.length - a.w.length);
  for (const { i, w } of order) {
    for (let at = w ? rest.indexOf(w) : -1;at >= 0; at = rest.indexOf(w, at + 1)) {
      if (/[\p{L}\p{N}]/u.test(rest[at - 1]) || /[\p{L}\p{N}]/u.test(rest[at + w.length] ?? " "))
        continue;
      rest = rest.slice(0, at) + "\x00".repeat(w.length) + rest.slice(at + w.length);
      found.push({ i, at });
      break;
    }
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.i);
}
function usedItems(items, served, valueOf) {
  const labels = items.map(textOf);
  const used = new Set;
  for (const f of served) {
    const value = valueOf(f);
    if (!value)
      continue;
    if (f.kind === "line" || f.kind === "text")
      wordsIn(value, labels).forEach((i) => used.add(items[i]));
    else {
      const hit = items.find((it, i) => !used.has(it) && plain(labels[i]).toLowerCase() === plain(value).toLowerCase());
      if (hit)
        used.add(hit);
    }
  }
  return used;
}
var showsMark = (state, id) => state.name !== "solution" && (state.config.marks ? state.config.marks.includes(id) : state.name === "checked");
function setAttr(el, name, value) {
  if (el.getAttribute(name) !== value)
    dfDollar(el).attr(name, value);
}
function applyMarkup(root, state, fields, struck, answersAttr) {
  const answers = state.config.answers ?? {};
  const valueOf = (f) => answers[f.id] ?? "";
  for (const f of fields) {
    const grade = showsMark(state, f.id) ? gradeOf(f, valueOf(f)) : null;
    if (f.kind === "choice") {
      const chosen = valueOf(f).split(",").filter(Boolean);
      f.options.forEach((label, i) => {
        const on = chosen.includes(String(i));
        const right = f.expected.includes(String(i));
        setAttr(label, "data-result", !grade ? null : !chosen.length ? "missing" : on ? right ? "right" : "wrong" : null);
      });
    } else
      setAttr(f.host, "data-result", grade?.result ?? null);
  }
  for (const list of $$(root, ".ws-word-bank, .ws-tiles")) {
    const items = Array.from(list.children).filter((li) => !struck.has(li));
    const used = usedItems(items, servedBy(root, fields, list), valueOf);
    items.forEach((li) => setAttr(li, "data-state", used.has(li) ? "used" : null));
  }
  setAttr(root, "data-answers", state.name === "solution" ? "shown" : answersAttr);
}
var struckIn = (root) => new Set($$(root, ".ws-word-bank > [data-state], .ws-tiles > [data-state]"));
function collect(rt) {
  const out = {};
  for (const f of rt.fields) {
    const value = rt.controls.get(f.id)?.get() ?? "";
    if (value)
      out[f.id] = value;
  }
  return out;
}
function triggerStateChange(root, name, config) {
  const rt = runtimeOf(root);
  if (!rt)
    return;
  if (config.answers)
    for (const f of rt.fields)
      rt.controls.get(f.id)?.set(config.answers[f.id] ?? "");
  if (name !== "solution" || config.marks)
    rt.marks = config.marks;
  const state = { name, config: { answers: collect(rt), ...rt.marks ? { marks: rt.marks } : {} } };
  applyMarkup(root, state, rt.fields, rt.struck, rt.answersAttr);
  const words = wordsOf(root);
  for (const f of rt.fields) {
    const grade = showsMark(state, f.id) ? gradeOf(f, state.config.answers[f.id] ?? "") : null;
    const hosts = f.kind === "choice" ? f.options : [f.host];
    for (const host of hosts) {
      const mark = $$(host, ".ws-practice-mark").find((m) => m.parentElement === host);
      if (!mark)
        continue;
      const result = host.getAttribute("data-result");
      setAttr(mark, "aria-label", result ? words[result] : null);
      setAttr(mark, "aria-hidden", result ? null : "true");
      const percent = grade?.trace && state.config.answers[f.id] ? `${grade.trace.percent} %` : "";
      if (mark.textContent !== percent)
        dfDollar(mark).text(percent);
    }
    rt.controls.get(f.id)?.paint?.(grade);
  }
  rt.repaint.forEach((paint) => paint());
  paintBar(root, rt, state);
}
var wsPracticeApi = componentState({
  component: "ws-practice",
  states: wsPracticeStates,
  mergeConfig: true,
  apply: (el, state, _previous, incoming) => triggerStateChange(el, state.name, {
    answers: state.config.answers,
    marks: incoming?.marks
  }),
  read: (el, state) => {
    const rt = runtimeOf(el);
    return rt ? { name: state.name, config: { answers: collect(rt), ...rt.marks ? { marks: rt.marks } : {} } } : state;
  },
  markup: (el, state) => applyMarkup(el, state, scan(el), struckIn(el), el.getAttribute("data-answers")),
  events: ["input", "change"]
});
df$.wsPracticeApi = wsPracticeApi;
df$.wsPracticeStates = wsPracticeStates;
function scoreOf(rt) {
  const score = { right: 0, total: 0, results: {} };
  for (const f of rt.fields) {
    const grade = gradeOf(f, rt.controls.get(f.id)?.get() ?? "");
    if (!grade)
      continue;
    score.right += grade.got;
    score.total += grade.of;
    score.results[f.id] = grade.result;
  }
  return score;
}
var settled = (config) => JSON.parse(JSON.stringify(config));
function changed(root, field, finished) {
  const rt = runtimeOf(root);
  const state = root.store.value;
  const value = rt.controls.get(field.id)?.get() ?? "";
  const live = root.getAttribute("data-check") === "live";
  const all = state.name === "checked" ? rt.fields.map((f) => f.id) : [];
  const marks = (rt.marks ?? all).filter((id) => id !== field.id);
  if (live && finished && value)
    marks.push(field.id);
  const name = state.name === "checked" && marks.length ? "checked" : "default";
  wsPracticeApi.setState(root, name, { answers: collect(rt), ...marks.length ? { marks } : {} });
  root.dispatchEvent(new CustomEvent("ws-practice-change", { bubbles: true, detail: { id: field.id, value } }));
}
function check(root) {
  const rt = runtimeOf(root);
  wsPracticeApi.setState(root, "checked", {});
  const score = scoreOf(rt);
  root.dispatchEvent(new CustomEvent("ws-practice-check", {
    bubbles: true,
    detail: { right: score.right, total: score.total, results: score.results }
  }));
  return score;
}
function reset(root) {
  const rt = runtimeOf(root);
  if (rt.pick)
    setAttr(rt.pick, "data-selected", null);
  rt.pick = null;
  rt.target = null;
  wsPracticeApi.setState(root, "default", { answers: {} });
}
function reveal(root, on) {
  const rt = runtimeOf(root);
  const { name } = root.store.value;
  if (on && name !== "solution") {
    rt.back = name;
    wsPracticeApi.setState(root, "solution", {});
  } else if (!on && name === "solution")
    wsPracticeApi.setState(root, rt.back, rt.marks ? { marks: rt.marks } : {});
}
var markOf = () => make('<span class="ws-practice-mark" role="img" aria-hidden="true" data-ce-chrome></span>');
var inputsOf = (root) => $$(root, ".ws-practice-input");
function next(root, from) {
  const all = inputsOf(root);
  all[all.indexOf(from) + 1]?.focus();
}
function mountText(root, rt, f, index, words) {
  const long = f.kind === "line" || f.kind === "text";
  const input = make(long ? '<textarea class="ws-practice-input" rows="1" placeholder=" " data-ce-chrome></textarea>' : '<input class="ws-practice-input" type="text" size="1" placeholder=" " data-ce-chrome>');
  const digits = f.kind === "box" && f.expected.every((e) => /^\d+$/.test(e)) && f.expected.length > 0;
  const label = f.kind === "note" ? textOf(f.host.previousElementSibling ?? undefined) : f.kind === "text" ? words.text : `${words[f.kind]} ${index}`;
  const attrs = {
    "aria-label": label,
    autocomplete: "off",
    autocapitalize: f.kind === "text" || f.kind === "line" ? "sentences" : "off",
    autocorrect: "off",
    spellcheck: "false",
    enterkeyhint: f.kind === "text" ? "enter" : "next",
    ...digits ? { inputmode: "numeric" } : {}
  };
  for (const [name, value] of Object.entries(attrs))
    input.setAttribute(name, value);
  let counter;
  if (f.kind === "text") {
    input.style.setProperty("--_ws-lines", String(f.host.childElementCount));
    if (!f.expected.length)
      counter = make('<span class="ws-practice-count" aria-hidden="true" data-ce-chrome></span>');
  }
  const count = () => {
    const n = plain(input.value).split(" ").filter(Boolean).length;
    if (counter)
      dfDollar(counter).text(n === 1 ? words.word : n ? fill(words.words, n) : "");
  };
  if (f.kind === "text") {
    if (f.expected.length)
      input.setAttribute("data-graded", "");
    dfDollar(f.host.firstElementChild).before(input);
  } else
    dfDollar(f.host).append(input);
  if (f.kind !== "note")
    dfDollar(f.host).append(markOf());
  if (counter)
    dfDollar(f.host).append(counter);
  f.host.closest(".ws-write-lines")?.removeAttribute("aria-hidden");
  const length = f.kind === "box" ? Math.max(1, ...f.expected.map((e) => e.length)) : 0;
  dfDollar(input).on("focus", () => {
    rt.target = f;
    if (f.kind === "box")
      input.select();
  });
  dfDollar(input).on("input", (e) => {
    count();
    changed(root, f, false);
    if (length && !e.isComposing && input.value.length >= length && document.activeElement === input) {
      const row = f.host.closest("ol, ul");
      const boxes = row ? inputsOf(row) : [];
      boxes[boxes.indexOf(input) + 1]?.focus();
    }
  });
  dfDollar(input).on("change", () => changed(root, f, true));
  dfDollar(input).on("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing || f.kind === "text")
      return;
    e.preventDefault();
    next(root, input);
  });
  return {
    get: () => f.kind === "text" ? input.value.trim() && input.value : input.value.trim(),
    set: (value) => {
      if ((f.kind === "text" ? input.value : input.value.trim()) !== value)
        input.value = value;
      count();
    },
    focus: () => input.focus(),
    paint: (grade) => setAttr(input, "aria-invalid", grade && grade.result !== "right" ? "true" : null)
  };
}
function mountChoice(root, f) {
  const inputs = f.options.map((l) => $1(l, "input"));
  if (f.kind === "choice")
    f.options.forEach((l) => dfDollar(l).append(markOf()));
  inputs.forEach((i) => dfDollar(i).on("change", () => changed(root, f, true)));
  return {
    get: () => inputs.flatMap((i, n) => i.checked ? [String(n)] : []).join(","),
    set: (value) => {
      const on = value.split(",");
      inputs.forEach((i, n) => {
        const checked = on.includes(String(n));
        if (i.checked !== checked)
          i.checked = checked;
      });
    }
  };
}
var ICONS = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  clear: '<path d="M3 6h18"/><path d="M19 6v14H5V6"/><path d="M8 6V4h8v2"/>'
};
var tool = (icon, label) => make(`<button type="button" class="ws-practice-tool" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[icon]}</svg></button>`);
var shape = (svg, name) => {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("class", name);
  path.setAttribute("data-ce-chrome", "");
  dfDollar(svg).append(path);
  return path;
};
function mountDrawing(root, f, words) {
  let svg = f.kind === "trace" ? $1(f.host, "svg") : undefined;
  if (!svg) {
    svg = make('<svg class="ws-practice-canvas" viewBox="0 0 100 100" data-ce-chrome></svg>');
    const lines = $$(f.host, ".ws-write-lines").find((l) => l.parentElement === f.host);
    if (lines)
      dfDollar(lines).before(svg);
    else
      dfDollar(f.host).append(svg);
  }
  const surface = svg;
  const name = [
    textOf($1(f.host.closest("li") ?? f.host, ".ws-draw-grid-prompt")) || surface.getAttribute("aria-label"),
    words.draw
  ].filter(Boolean).join(" ");
  surface.setAttribute("role", "application");
  surface.setAttribute("aria-label", name);
  surface.setAttribute("tabindex", "0");
  surface.setAttribute("data-practice-surface", "");
  const box = viewBoxOf(surface);
  const size = Math.min(box.w, box.h);
  const missed = shape(surface, "ws-practice-missed");
  const ink = shape(surface, "ws-practice-ink");
  const stray = shape(surface, "ws-practice-stray");
  const cursor = shape(surface, "ws-practice-cursor");
  const tools = make('<span class="ws-practice-tools" data-ce-chrome></span>');
  const undo = tool("undo", words.undo);
  const clear = tool("clear", words.clear);
  dfDollar(tools).append(undo);
  dfDollar(tools).append(clear);
  dfDollar(f.host).append(tools);
  if (f.kind === "trace")
    dfDollar(f.host).append(markOf());
  let strokes = [];
  let current = null;
  let pointer = null;
  let sawPen = false;
  let pen = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
  let down = false;
  const paint = () => {
    ink.setAttribute("d", pathOf(current ? [...strokes, current] : strokes));
    tools.hidden = !strokes.length;
  };
  const point = (e) => {
    const r = surface.getBoundingClientRect();
    const scale = Math.min(r.width / box.w, r.height / box.h) || 1;
    return {
      x: round(box.x + (e.clientX - r.left - (r.width - box.w * scale) / 2) / scale),
      y: round(box.y + (e.clientY - r.top - (r.height - box.h * scale) / 2) / scale)
    };
  };
  const finish = () => {
    if (current?.length)
      strokes.push(current);
    current = null;
    pointer = null;
    paint();
    changed(root, f, true);
  };
  const add = (p) => {
    if (current && dist(current[current.length - 1], p) >= size * 0.004)
      current.push(p);
  };
  dfDollar(surface).on("pointerdown", (e) => {
    if (e.pointerType === "pen")
      sawPen = true;
    if (e.button !== 0 || pointer !== null || sawPen && e.pointerType === "touch")
      return;
    e.preventDefault();
    surface.focus({ preventScroll: true, focusVisible: false });
    down = false;
    if (current)
      finish();
    pointer = e.pointerId;
    try {
      surface.setPointerCapture(e.pointerId);
    } catch {}
    current = [point(e)];
    paint();
  });
  dfDollar(surface).on("pointermove", (e) => {
    if (e.pointerId !== pointer)
      return;
    const all = e.getCoalescedEvents?.() ?? [];
    (all.length ? all : [e]).forEach((c) => add(point(c)));
    paint();
  });
  const up = (e) => {
    if (e.pointerId === pointer)
      finish();
  };
  dfDollar(surface).on("pointerup", up);
  dfDollar(surface).on("pointercancel", up);
  const cursorAt = () => {
    const r = size * 0.018;
    cursor.setAttribute("d", `M${pen.x - r} ${pen.y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`);
    cursor.toggleAttribute("data-down", down);
  };
  const back = () => {
    strokes = strokes.slice(0, -1);
    paint();
    changed(root, f, true);
  };
  dfDollar(surface).on("keydown", (e) => {
    const by = (e.shiftKey ? 0.05 : 0.02) * size;
    const move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[e.key];
    if (move) {
      pen = {
        x: round(clamp(pen.x + move[0], box.x, box.x + box.w)),
        y: round(clamp(pen.y + move[1], box.y, box.y + box.h))
      };
      if (down)
        add(pen);
    } else if (e.key === " " || e.key === "Enter") {
      down = !down;
      if (down)
        current = [pen];
      else
        finish();
    } else if (e.key === "z" && (e.ctrlKey || e.metaKey) || e.key === "Backspace")
      back();
    else
      return;
    e.preventDefault();
    cursorAt();
    paint();
  });
  dfDollar(surface).on("blur", () => {
    if (down) {
      down = false;
      finish();
      cursorAt();
    }
  });
  dfDollar(undo).on("click", back);
  dfDollar(clear).on("click", () => {
    strokes = [];
    paint();
    changed(root, f, true);
    surface.focus({ preventScroll: true, focusVisible: false });
  });
  cursorAt();
  paint();
  return {
    get: () => pathOf(strokes),
    set: (value) => {
      if (value === pathOf(strokes))
        return;
      strokes = strokesOf(value);
      paint();
    },
    paint: (grade) => {
      missed.setAttribute("d", strokes.length && grade?.trace?.missed || "");
      stray.setAttribute("d", grade?.trace?.stray ?? "");
    }
  };
}
function mountPicture(root, f, words) {
  const area = make(`<span class="ws-practice-picture" role="application" tabindex="0" data-ce-chrome><span class="ws-practice-aim" aria-hidden="true"></span></span>`);
  area.setAttribute("aria-label", words.cross);
  dfDollar(f.host).append(area);
  dfDollar(f.host).append(markOf());
  const aim = area.firstElementChild;
  let points = [];
  let at = { x: 50, y: 50 };
  let crosses = [];
  const place = (el, p) => {
    el.style.left = `${p.x}%`;
    el.style.top = `${p.y}%`;
  };
  const paint = () => {
    crosses.forEach((c) => c.remove());
    crosses = points.map((p) => {
      const cross = make('<span class="ws-practice-cross" aria-hidden="true"></span>');
      place(cross, p);
      dfDollar(area).append(cross);
      return cross;
    });
    place(aim, at);
  };
  const toggle = (p) => {
    const near = points.findIndex((o) => Math.hypot(o.x - p.x, (o.y - p.y) * 0.75) < 5);
    if (near >= 0)
      points.splice(near, 1);
    else
      points.push({ x: round(p.x), y: round(p.y) });
    paint();
    changed(root, f, true);
  };
  dfDollar(area).on("click", (e) => {
    const r = area.getBoundingClientRect();
    toggle({ x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 });
  });
  dfDollar(area).on("keydown", (e) => {
    const by = e.shiftKey ? 10 : 2;
    const move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[e.key];
    if (move)
      at = { x: clamp(at.x + move[0], 0, 100), y: clamp(at.y + move[1], 0, 100) };
    else if (e.key === "Enter" || e.key === " ")
      toggle(at);
    else
      return;
    e.preventDefault();
    place(aim, at);
  });
  const value = () => points.map((p) => `${p.x},${p.y}`).join(" ");
  paint();
  return {
    get: value,
    set: (v) => {
      if (v === value())
        return;
      points = pointsOf(v);
      paint();
    },
    paint: (grade) => {
      const { stray } = hits(f, value());
      crosses.forEach((c, i) => setAttr(c, "data-result", grade ? stray[i] ? "wrong" : "right" : null));
    }
  };
}
function button(li, source, words) {
  li.setAttribute("role", "button");
  li.setAttribute("tabindex", "0");
  li.setAttribute("data-practice-source", source);
  const list = li.parentElement;
  if (list.getAttribute("role") !== "group") {
    list.setAttribute("role", "group");
    if (!list.hasAttribute("aria-label"))
      list.setAttribute("aria-label", words.list);
  }
}
var setField = (root, rt, f, value) => {
  rt.controls.get(f.id).set(value);
  changed(root, f, true);
};
function pressWord(root, rt, li, into) {
  const served = servedBy(root, rt.fields, li.parentElement);
  const word = textOf(li);
  const valueOf = (f) => rt.controls.get(f.id).get();
  const same = (f) => plain(valueOf(f)).toLowerCase() === plain(word).toLowerCase();
  if (!into && li.dataset.state === "used") {
    const holder = served.find(same);
    if (holder)
      setField(root, rt, holder, "");
    return;
  }
  const typing = served.find((f) => f === rt.target && document.activeElement && f.host.contains(document.activeElement));
  const open = served.filter((f) => !valueOf(f));
  const takes = typing && (!valueOf(typing) || typing.kind === "line" || typing.kind === "text") ? typing : null;
  const after = typing ? open.find((f) => served.indexOf(f) > served.indexOf(typing)) : null;
  const target = into ?? takes ?? after ?? open[0] ?? typing;
  if (!target)
    return;
  if (target.kind === "line" || target.kind === "text")
    setField(root, rt, target, `${valueOf(target)} ${word}`.trim());
  else {
    const exact = target.expected.find((e) => e.toLowerCase() === word.toLowerCase());
    setField(root, rt, target, exact ?? word);
    if (typing && !into) {
      const empty = served.find((f) => !valueOf(f));
      if (empty)
        rt.controls.get(empty.id)?.focus?.();
    }
  }
}
function pressTile(root, rt, li) {
  const list = li.parentElement;
  const field = servedBy(root, rt.fields, list)[0];
  if (!field)
    return;
  const items = Array.from(list.children);
  const labels = items.map(textOf);
  const order = wordsIn(rt.controls.get(field.id).get(), labels);
  const at = items.indexOf(li);
  const now = order.includes(at) ? order.filter((i) => i !== at) : [...order, at];
  let sentence = now.map((i) => labels[i]).join(" ");
  const model = field.expected[0] ?? "";
  if (/^\p{Lu}/u.test(model))
    sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  if (now.length === items.length)
    sentence += /[.!?]+$/.exec(model)?.[0] ?? "";
  setField(root, rt, field, sentence);
}
function pressItem(root, rt, li) {
  const section = exerciseOf(root, li);
  const boxes = rt.fields.filter((f) => f.kind === "box" && section.contains(f.host));
  const valueOf = (f) => rt.controls.get(f.id).get();
  const own = boxes.find((f) => li.contains(f.host));
  if (own) {
    const taken = [
      ...boxes.map(valueOf),
      ...$$(section, ".ws-answer-box[data-example]").map((b) => b.dataset.key ?? "")
    ];
    let n = 1;
    while (taken.includes(String(n)))
      n++;
    setField(root, rt, own, valueOf(own) ? "" : String(n));
    return;
  }
  const letter = textOf($1(li, ".ws-ordering-label"));
  const holder = boxes.find((f) => loose(valueOf(f)) === loose(letter));
  const target = holder ?? boxes.find((f) => !valueOf(f));
  if (target)
    setField(root, rt, target, holder ? "" : letter);
}
function pairsOf(rt, matching) {
  const left = $$(matching, ".ws-matching-left > li");
  const boxes = $$(matching, ".ws-matching-answers .ws-answer-box");
  return left.map((li, i) => {
    const host = boxes[i] ?? li;
    const field = rt.fields.find((f) => f.host === host) ?? null;
    return { left: li, field, key: host.getAttribute("data-key") ?? "" };
  });
}
function mountMatching(root, rt, matching, words) {
  const columns = $1(matching, ".ws-matching-columns");
  if (!columns)
    return;
  const pairs = pairsOf(rt, matching);
  const right = $$(matching, ".ws-matching-right > li");
  const across = matching.getAttribute("data-variant") === "across";
  pairs.forEach((p) => {
    if (p.field)
      button(p.left, "left", words);
  });
  right.forEach((li) => button(li, "right", words));
  const lines = make('<svg class="ws-practice-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-ce-chrome></svg>');
  dfDollar(columns).append(lines);
  const valueOf = (f) => rt.controls.get(f.id).get();
  const partner = (key) => right.find((li) => loose(keyOf(li)) === loose(key));
  const end = (li, first) => {
    const frame = lines.getBoundingClientRect();
    const r = li.getBoundingClientRect();
    const x = across ? r.left + r.width / 2 : first ? r.right : r.left;
    const y = across ? first ? r.bottom : r.top : r.top + r.height / 2;
    return { x: (x - frame.left) / frame.width * 100, y: (y - frame.top) / frame.height * 100 };
  };
  let drag = null;
  const paint = () => {
    if (!lines.getBoundingClientRect().width)
      return;
    $$(lines, "path").forEach((p) => p.remove());
    const key = root.closest('[data-answers="shown"]');
    const line = (a, b, kind) => {
      const p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("d", `M${a.x} ${a.y}L${b.x} ${b.y}`);
      p.setAttribute("data-line", kind);
      dfDollar(lines).append(p);
    };
    for (const p of pairs) {
      const value = !p.field || key && p.key ? p.key : valueOf(p.field);
      const to = value ? partner(value) : undefined;
      if (p.field)
        setAttr(p.left, "aria-description", to ? fill(words.linked, keyOf(to)) : null);
      if (!to || !p.field && $1(matching, ".ws-matching-example"))
        continue;
      const result = p.field?.host.getAttribute("data-result");
      line(end(p.left, true), end(to, false), !p.field ? "example" : key ? "solution" : result ?? "drawn");
    }
    if (drag)
      line(end(drag.from, drag.from.dataset.practiceSource === "left"), drag.to, "drawn");
  };
  rt.repaint.add(paint);
  new ResizeObserver(paint).observe(columns);
  const connect = (a, b) => {
    const leftItem = a.dataset.practiceSource === "left" ? a : b;
    const rightItem = leftItem === a ? b : a;
    const pair = pairs.find((p) => p.left === leftItem);
    if (!pair?.field || rightItem.dataset.practiceSource !== "right")
      return;
    const key = keyOf(rightItem);
    if (loose(valueOf(pair.field)) === loose(key)) {
      setField(root, rt, pair.field, "");
      return;
    }
    const wanted = pairs.filter((p) => loose(p.key) === loose(key)).length;
    const holders = pairs.filter((p) => p.field && loose(valueOf(p.field)) === loose(key));
    if (holders.length >= Math.max(1, wanted))
      setField(root, rt, holders[0].field, "");
    setField(root, rt, pair.field, key);
  };
  const pick = (li) => {
    if (rt.pick)
      setAttr(rt.pick, "data-selected", null);
    rt.pick = li;
    if (li)
      setAttr(li, "data-selected", "");
  };
  const press = (li) => {
    const first = rt.pick && matching.contains(rt.pick) ? rt.pick : null;
    if (first && first !== li && first.dataset.practiceSource !== li.dataset.practiceSource) {
      pick(null);
      connect(first, li);
    } else
      pick(first === li ? null : li);
  };
  const item = (target) => target?.closest?.('[data-practice-source="left"], [data-practice-source="right"]') ?? null;
  let start = null;
  let dragged = false;
  dfDollar(columns).on("pointerdown", (e) => {
    const li = item(e.target);
    dragged = false;
    if (li && e.button === 0)
      start = { id: e.pointerId, li, x: e.clientX, y: e.clientY };
  });
  dfDollar(columns).on("pointermove", (e) => {
    if (!start || e.pointerId !== start.id)
      return;
    if (!drag && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8)
      return;
    if (!drag) {
      columns.setPointerCapture(e.pointerId);
      pick(null);
      document.getSelection()?.removeAllRanges();
    }
    const frame = lines.getBoundingClientRect();
    drag = {
      from: start.li,
      to: {
        x: (e.clientX - frame.left) / frame.width * 100,
        y: (e.clientY - frame.top) / frame.height * 100
      }
    };
    paint();
  });
  const release = (e) => {
    if (!start || e.pointerId !== start.id)
      return;
    const from = start.li;
    start = null;
    if (!drag)
      return;
    drag = null;
    dragged = true;
    const to = e.type === "pointerup" ? item(document.elementFromPoint(e.clientX, e.clientY)) : null;
    if (to && matching.contains(to) && to !== from)
      connect(from, to);
    paint();
  };
  dfDollar(columns).on("pointerup", release);
  dfDollar(columns).on("pointercancel", release);
  dfDollar(columns).on("click", (e) => {
    const li = item(e.target);
    if (li && !dragged)
      press(li);
    dragged = false;
  });
  dfDollar(columns).on("keydown", (e) => {
    const li = item(e.target);
    if (!li)
      return;
    if (e.key === "Enter" || e.key === " ")
      press(li);
    else if (e.key === "Escape" && rt.pick)
      pick(null);
    else if (e.key === "Delete" || e.key === "Backspace") {
      const pair = pairs.find((p) => p.left === li);
      if (pair?.field)
        setField(root, rt, pair.field, "");
    } else
      return;
    e.preventDefault();
  });
}
function mountLists(root, rt, words) {
  for (const list of $$(root, ".ws-word-bank, .ws-tiles")) {
    if (!servedBy(root, rt.fields, list).length)
      continue;
    const kind = list.classList.contains("ws-tiles") ? "tile" : "word";
    Array.from(list.children).forEach((li) => {
      if (!rt.struck.has(li))
        button(li, kind, words);
    });
  }
  for (const li of $$(root, ".ws-ordering-items > li")) {
    const boxed = $1(li, ".ws-answer-box");
    if (boxed?.hasAttribute("data-example"))
      continue;
    if (boxed)
      li.setAttribute("data-practice-source", "item");
    else
      button(li, "item", words);
  }
  const press = (li) => {
    const source = li.dataset.practiceSource;
    if (source === "word")
      pressWord(root, rt, li);
    else if (source === "tile")
      pressTile(root, rt, li);
    else if (source === "item")
      pressItem(root, rt, li);
  };
  const item = (target) => target?.closest?.('[data-practice-source="word"], [data-practice-source="tile"], [data-practice-source="item"]') ?? null;
  const inField = (target) => !!target?.closest?.(".ws-practice-input, .ws-practice-mark");
  let drag = null;
  let dragged = false;
  dfDollar(root).on("mousedown", (e) => {
    if (item(e.target) && !inField(e.target))
      e.preventDefault();
  });
  dfDollar(root).on("pointerdown", (e) => {
    const li = item(e.target);
    dragged = false;
    if (li?.dataset.practiceSource === "word" && e.button === 0)
      drag = { id: e.pointerId, li, x: e.clientX, y: e.clientY, ghost: null };
  });
  dfDollar(root).on("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id)
      return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8)
        return;
      drag.li.setPointerCapture(e.pointerId);
      drag.ghost = make('<span class="ws-practice-ghost" aria-hidden="true" data-ce-chrome></span>');
      dfDollar(drag.ghost).text(textOf(drag.li));
      dfDollar(root).append(drag.ghost);
    }
    drag.ghost.style.translate = `${e.clientX}px ${e.clientY}px`;
  });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id)
      return;
    const { li, ghost } = drag;
    drag = null;
    if (!ghost)
      return;
    ghost.remove();
    dragged = true;
    if (e.type !== "pointerup")
      return;
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const field = servedBy(root, rt.fields, li.parentElement).find((f) => under && f.host.contains(under));
    if (!field)
      return;
    if (li.dataset.state === "used")
      pressWord(root, rt, li);
    pressWord(root, rt, li, field);
  };
  dfDollar(root).on("pointerup", drop);
  dfDollar(root).on("pointercancel", drop);
  dfDollar(root).on("click", (e) => {
    const li = item(e.target);
    if (li && !dragged && !inField(e.target))
      press(li);
    dragged = false;
  });
  dfDollar(root).on("keydown", (e) => {
    const li = item(e.target);
    if (!li || li !== e.target || e.key !== "Enter" && e.key !== " ")
      return;
    e.preventDefault();
    press(li);
  });
}
function mountBar(root, rt, words) {
  if (!rt.fields.length || root.getAttribute("data-bar") === "none")
    return;
  const bar = make('<div class="ws-practice-bar" role="group" data-ce-chrome><output class="ws-practice-score"></output></div>');
  bar.setAttribute("aria-label", words.bar);
  const act = (label, main = false) => {
    const b = make('<button type="button" class="ws-practice-button"></button>');
    if (main)
      b.dataset.main = "";
    dfDollar(b).text(label);
    dfDollar(bar).append(b);
    return b;
  };
  const graded = rt.fields.some((f) => f.expected.length);
  const resetButton = act(words.reset);
  let sure;
  const calm = () => {
    clearTimeout(sure);
    sure = undefined;
    dfDollar(resetButton).text(words.reset);
  };
  dfDollar(resetButton).on("click", () => {
    if (sure === undefined && Object.keys(collect(rt)).length) {
      dfDollar(resetButton).text(words.sure);
      sure = setTimeout(calm, 4000);
      return;
    }
    calm();
    reset(root);
  });
  let solve;
  if ((graded || $1(root, ".ws-model-answer")) && root.getAttribute("data-reveal") !== "none") {
    solve = act(words.solve);
    dfDollar(solve).on("click", () => reveal(root, root.store.value.name !== "solution"));
  }
  if (graded)
    dfDollar(act(words.check, true)).on("click", () => check(root));
  dfDollar(root).append(bar);
  rt.bar = { score: $1(bar, ".ws-practice-score"), solve, reset: resetButton };
}
function paintBar(root, rt, state) {
  if (!rt.bar)
    return;
  const words = wordsOf(root);
  const graded = rt.fields.filter((f) => f.expected.length);
  const all = graded.length > 0 && graded.every((f) => showsMark(state, f.id));
  let text;
  if (all) {
    const { right, total } = scoreOf(rt);
    text = right === total ? `${words.done} ${fill(words.score, right, total)}` : fill(words.score, right, total);
    setAttr(rt.bar.score, "data-result", right === total ? "right" : null);
  } else {
    const answers = state.config.answers ?? {};
    const counted = rt.fields.filter((f) => f.kind !== "note");
    text = fill(words.solved, counted.filter((f) => answers[f.id]).length, counted.length);
    setAttr(rt.bar.score, "data-result", null);
  }
  if (rt.bar.score.textContent !== text)
    dfDollar(rt.bar.score).text(text);
  if (rt.bar.solve) {
    const on = state.name === "solution";
    const label = on ? words.hide : words.solve;
    if (rt.bar.solve.textContent !== label)
      dfDollar(rt.bar.solve).text(label);
  }
}
var seen = 0;
function mount(root) {
  const words = wordsOf(root);
  const rt = {
    fields: scan(root),
    controls: new Map,
    struck: struckIn(root),
    answersAttr: root.getAttribute("data-answers"),
    bar: null,
    target: null,
    pick: null,
    repaint: new Set,
    marks: undefined,
    back: "default"
  };
  root._wsPractice = rt;
  const count = {};
  for (const f of rt.fields) {
    const index = count[f.kind] = (count[f.kind] ?? 0) + 1;
    if (f.kind === "choice" || f.kind === "face")
      rt.controls.set(f.id, mountChoice(root, f));
    else if (f.kind === "trace" || f.kind === "draw")
      rt.controls.set(f.id, mountDrawing(root, f, words));
    else if (f.kind === "picture")
      rt.controls.set(f.id, mountPicture(root, f, words));
    else if (f.kind === "match") {
      let partner = "";
      rt.controls.set(f.id, { get: () => partner, set: (value) => void (partner = value) });
      dfDollar(f.host).append(markOf());
    } else
      rt.controls.set(f.id, mountText(root, rt, f, index, words));
  }
  for (const label of $$(root, ".ws-choice[data-example]")) {
    const input = $1(label, "input");
    if (!input)
      continue;
    const group = input.type === "radio" && input.name ? $$(root, 'input[type="radio"]') : [input];
    group.filter((i) => i === input || i.name === input.name).forEach((i) => i.disabled = true);
  }
  mountLists(root, rt, words);
  for (const m of root.matches(".ws-matching") ? [root] : $$(root, ".ws-matching"))
    mountMatching(root, rt, m, words);
  mountBar(root, rt, words);
}
function init() {
  dfDollar(".ws-practice:not([data-init])").toArray().forEach((el) => {
    el.dataset.init = "";
    if (el.parentElement?.closest(".ws-practice"))
      return;
    mount(el);
    const rt = runtimeOf(el);
    bindComponent(el, wsPracticeApi, { name: "default", config: { answers: collect(rt) } });
    const place = viewPersistence(el, "ws-practice", String(seen++));
    const kept = place ? persisted(place.key, null, {
      area: place.area,
      validate: (v) => v === null || typeof v === "object" && wsPracticeStates.includes(v.name) && Object.values(v.config?.answers ?? {}).every((a) => typeof a === "string")
    }) : null;
    const before = kept?.value;
    wsPracticeApi.setState(el, before?.name ?? "default", before ? settled(before.config) : {});
    if (kept)
      el.store.subscribe(() => {
        const state = wsPracticeApi.getState(el);
        kept.set({ name: state.name, config: settled(state.config) });
      });
  });
}
var resolve = (target) => {
  const el = typeof target === "string" ? dfDollar(target).get(0) : target;
  let root = el?.closest?.(".ws-practice") ?? null;
  while (root && !runtimeOf(root))
    root = root.parentElement?.closest(".ws-practice") ?? null;
  return root ?? undefined;
};
df$.wsPractice = {
  check: (target) => {
    const root = resolve(target);
    return root ? check(root) : null;
  },
  score: (target) => {
    const root = resolve(target);
    return root ? scoreOf(runtimeOf(root)) : null;
  },
  reveal: (target, on = true) => {
    const root = resolve(target);
    if (root)
      reveal(root, on);
  },
  reset: (target) => {
    const root = resolve(target);
    if (root)
      reset(root);
  },
  traceScore: (expected, drawn, options) => traceScore(expected, drawn, options)
};
init();
new MutationObserver(init).observe(document, { childList: true, subtree: true });

//# debugId=DD496FAAD7DF682A64756E2164756E21
//# sourceMappingURL=worksheets.js.map
