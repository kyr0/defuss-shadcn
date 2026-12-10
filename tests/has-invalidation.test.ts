import { describe, expect, it } from 'vitest';

/**
 * Why: two shapes of :has() rule made every DOM insertion anywhere on a page re-style the whole document - Chromium
 * cannot tell which elements such a rule reaches, so it invalidates all of them. VERIFIED (2026-12-03, a docs page,
 * tmp/perf/has.ts + has3.ts): one insertion into <body> cost ~40 ms and re-styled 3,659 of 3,659 elements while any
 * of these was in all.css, ~19 ms and 1,559 elements without them.
 *
 * - a featureless target after a :has() - `.teaser:has(> .teaser-media) > :not(.teaser-media)`, `... > :first-child`,
 *   `... *`: the target names no class, id, tag or attribute, so a :has() change re-styles the whole subtree;
 * - :nth-child(N of S) inside a :has() argument (the FAB counted its actions that way).
 *
 * Every component and theme stylesheet is parsed by the browser (nesting resolved through the CSSOM) and checked.
 */

// Vite reads import.meta.glob statically: literal options in every call
const sheets: Record<string, string> = {
  ...(import.meta.glob('../src/components/**/*.css', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >),
  ...(import.meta.glob('../src/theme/utils/*.css', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >),
};

/** split at a top-level separator (outside parentheses and brackets) */
function topLevel(s: string, sep: RegExp): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (!depth && sep.test(ch)) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

/** does a compound name a class, id, attribute or tag (inside :is() / :where(): every argument must) */
function featured(compound: string): boolean {
  const bare = compound
    .replace(/::?[a-z-]+\((?:[^()]|\([^()]*\))*\)/gi, (m) =>
      /^:(is|where)\(/.test(m) && topLevel(m.slice(m.indexOf('(') + 1, -1), /,/).every(featured) ? '.x' : '',
    )
    .replace(/::?[a-z-]+/gi, '');
  return /[.#[]|^[a-z]/i.test(bare);
}

/** the rules of a sheet as full selectors (a nested rule's & resolved to :is(parent)) */
function selectors(text: string): string[] {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  const out: string[] = [];
  const walk = (rules: CSSRuleList, parent: string[]) => {
    for (const rule of Array.from(rules)) {
      let own = parent;
      if (rule instanceof CSSStyleRule) {
        const list = topLevel(rule.selectorText, /,/);
        own = parent.length
          ? list.flatMap((s) =>
              parent.map((p) => (s.includes('&') ? s.replaceAll('&', `:is(${p})`) : `:is(${p}) ${s}`)),
            )
          : list;
        out.push(...own);
      }
      const nested = (rule as CSSGroupingRule).cssRules;
      if (nested) walk(nested, own);
    }
  };
  walk(sheet.cssRules, []);
  return out;
}

/** the :has() rules that re-style a whole document on an insertion, as "file: selector" */
function wholeDocumentHas(files: Record<string, string>): string[] {
  const found: string[] = [];
  for (const [file, text] of Object.entries(files)) {
    for (const sel of selectors(text)) {
      if (!sel.includes(':has(')) continue;
      const compounds = topLevel(sel.replace(/\s*([>+~])\s*/g, ' $1 '), /\s/).filter((t) => !/^[>+~]$/.test(t));
      const target = compounds[compounds.length - 1];
      const hasBefore = compounds.slice(0, -1).some((c) => c.includes(':has('));
      if (hasBefore && !featured(target)) found.push(`${file}: ${sel}`);
      if (/:has\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*:nth-(?:last-)?child\(\s*[^)]*\bof\b/.test(sel))
        found.push(`${file}: ${sel}`);
    }
  }
  return found;
}

describe(':has() rules that re-style the whole document', () => {
  it('the checker finds both shapes and passes the named ones', () => {
    const found = wholeDocumentHas({
      'probe.css': `
        .teaser:has(> .teaser-media) > :not(.teaser-media) { color: red }
        .a:has(> .b) { & > :first-child { color: red } }
        .menu:has(> :not(.main):nth-child(3 of :not(.main))) > .item { color: red }
        .ok:has(> .b) > .c:not(.d) { color: red }
        .ok2:has(> .b) > :is(.c, .d):first-child { color: red }
        .ok3:has(> .b) { color: red }`,
    });
    expect(found.map((f) => f.split(': ')[1])).toEqual([
      '.teaser:has(> .teaser-media) > :not(.teaser-media)',
      ':is(.a:has(> .b)) > :first-child',
      '.menu:has(> :not(.main):nth-child(3 of :not(.main))) > .item',
    ]);
  });

  it('no component or theme stylesheet has one', () => {
    expect(Object.keys(sheets).length).toBeGreaterThan(100);
    expect(wholeDocumentHas(sheets)).toEqual([]);
  });
});
