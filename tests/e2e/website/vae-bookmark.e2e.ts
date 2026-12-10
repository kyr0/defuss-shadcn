import type { Page } from 'playwright';
import { cssSmoke } from '../lib/css-smoke.ts';

/**
 * Why: vae-bookmark is a CSS-only website block (Landing Page) - the fixture holds every
 * documented example, each in a frame whose transform contains the fixed ribbon; these
 * checks pin the corner it hangs in, the pull on hover and focus, and the fallbacks.
 */

/** the ribbon's offset inside its frame's padding box (the frame's transform makes it the containing block), in CSS px */
const place = (page: Page, id: string) =>
  page.evaluate((id) => {
    const el = document.querySelector(`#fx-${id} > div`)!;
    const frame = el.getBoundingClientRect();
    const r = document.querySelector(`#fx-${id} .mk-vae-bookmark`)!.getBoundingClientRect();
    const top = frame.top + el.clientTop;
    const left = frame.left + el.clientLeft;
    return {
      top: Math.round(r.top - top),
      start: Math.round(r.left - left),
      end: Math.round(left + el.clientWidth - r.right),
    };
  }, id);

const settled = (page: Page) =>
  page.waitForFunction(() => !document.getAnimations().some((a) => a instanceof CSSTransition), null, {
    timeout: 3_000,
  });

const bodyStyle = (page: Page, id: string, prop: string) =>
  page.$eval(`#fx-${id} .mk-vae-bookmark-body`, (el, p) => getComputedStyle(el).getPropertyValue(p), prop);

await cssSmoke('vae-bookmark', [
  {
    label: 'a link named "Built with VAE" to defuss-vae, in every example',
    run: async (page) => {
      const links = page.getByRole('link', { name: 'Built with VAE', exact: true });
      const n = await links.count();
      const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
      if (n !== 7 || hrefs.some((h) => h !== 'https://github.com/kyr0/defuss-vae'))
        throw new Error(JSON.stringify({ n, hrefs }));
    },
  },
  { label: 'fixed, above the page', selector: '#fx-default .mk-vae-bookmark', css: { position: 'fixed' } },
  {
    label: 'default: hangs in the top-end corner, its top 10px above the edge',
    run: async (page) => {
      const p = await place(page, 'default');
      if (p.end !== 24 || p.top !== -10) throw new Error(JSON.stringify(p));
    },
  },
  {
    label: 'the ribbon is cut into a bookmark with a notched end',
    run: async (page) => {
      const clip = await bodyStyle(page, 'default', 'clip-path');
      if (!/^polygon\(0px 0px, 100% 0px, 100% 100%, 50% calc\(100% - 14px\), 0px 100%\)$/.test(clip))
        throw new Error(clip);
    },
  },
  {
    label: 'hover pulls it down to the edge',
    run: async (page) => {
      await page.hover('#fx-default .mk-vae-bookmark');
      await settled(page);
      const p = await place(page, 'default');
      await page.mouse.move(0, 0);
      await settled(page);
      if (p.top !== 0) throw new Error(JSON.stringify(p));
    },
  },
  {
    label: 'keyboard focus pulls it down and draws a ring',
    run: async (page) => {
      await page.keyboard.press('Tab');
      await settled(page);
      const r = await page.evaluate(() => {
        const a = document.activeElement as HTMLElement;
        return { inDefault: !!a.closest('#fx-default'), outline: getComputedStyle(a).outlineStyle };
      });
      const p = await place(page, 'default');
      await page.evaluate(() => (document.activeElement as HTMLElement).blur());
      await settled(page);
      if (!r.inDefault || r.outline !== 'solid' || p.top !== 0) throw new Error(JSON.stringify({ ...r, ...p }));
    },
  },
  {
    // VERIFIED (2026-12-03): at z-index 40 a sticky Site Header (50) painted over the ribbon's top
    label: 'it hangs over a sticky Site Header',
    run: async (page) => {
      const hit = await page.evaluate(() => {
        document.querySelector('#fx-header')!.scrollIntoView({ block: 'center' });
        const header = document.querySelector('#fx-header .mk-header')!.getBoundingClientRect();
        const r = document.querySelector('#fx-header .mk-vae-bookmark')!.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, header.top + header.height / 2);
        return el?.closest('.mk-vae-bookmark') ? 'ribbon' : `${el?.tagName}.${el?.className}`;
      });
      await page.evaluate(() => scrollTo(0, 0));
      if (hit !== 'ribbon') throw new Error(`the point over the header hit ${hit}`);
    },
  },
  {
    label: 'slim: a 2.25rem ribbon, its words set vertically, a shorter notch',
    run: async (page) => {
      const r = await page.$eval('#fx-slim .mk-vae-bookmark', (a) => ({
        width: Math.round(a.getBoundingClientRect().width),
        kicker: getComputedStyle(a.querySelector('.mk-vae-bookmark-kicker')!).writingMode,
        mark: getComputedStyle(a.querySelector('.mk-vae-bookmark-mark')!).writingMode,
        clip: getComputedStyle(a.querySelector('.mk-vae-bookmark-body')!).clipPath,
      }));
      const p = await place(page, 'slim');
      if (
        r.width !== 36 ||
        r.kicker !== 'vertical-rl' ||
        r.mark !== 'vertical-rl' ||
        !r.clip.includes('calc(100% - 12px)') ||
        p.end !== 24 ||
        p.top !== -10
      )
        throw new Error(JSON.stringify({ ...r, ...p }));
    },
  },
  {
    label: 'paper: card paper, a primary icon, a muted kicker',
    run: async (page) => {
      const r = await page.evaluate(() => {
        const probe = (v: string) => {
          const s = document.createElement('span');
          s.style.color = `var(${v})`;
          document.body.append(s);
          const c = getComputedStyle(s).color;
          s.remove();
          return c;
        };
        const a = document.querySelector('#fx-paper .mk-vae-bookmark')!;
        const body = a.querySelector('.mk-vae-bookmark-body')!;
        return {
          width: Math.round(a.getBoundingClientRect().width),
          bg: getComputedStyle(body).backgroundColor,
          icon: getComputedStyle(body.querySelector('svg')!).color,
          kicker: getComputedStyle(a.querySelector('.mk-vae-bookmark-kicker')!).color,
          card: probe('--card'),
          primary: probe('--primary'),
          muted: probe('--muted-foreground'),
        };
      });
      if (r.width !== 64 || r.bg !== r.card || r.icon !== r.primary || r.kicker !== r.muted)
        throw new Error(JSON.stringify(r));
    },
  },
  {
    label: 'paper: a cord and a tassel hang from the notch and swing on hover',
    run: async (page) => {
      const tassel = () =>
        page.$eval('#fx-paper .mk-vae-bookmark', (a) => {
          const s = getComputedStyle(a, '::after');
          return { content: s.content, height: s.height, rotate: s.rotate };
        });
      const rest = await tassel();
      await page.hover('#fx-paper .mk-vae-bookmark');
      await settled(page);
      const hover = await tassel();
      await page.mouse.move(0, 0);
      await settled(page);
      if (rest.content !== '""' || rest.height !== '38px' || rest.rotate !== 'none' || hover.rotate !== '6deg')
        throw new Error(JSON.stringify({ rest, hover }));
    },
  },
  {
    label: "data-side='start': the top-start corner",
    run: async (page) => {
      const p = await place(page, 'start');
      if (p.start !== 24 || p.top !== -10) throw new Error(JSON.stringify(p));
    },
  },
  {
    label: 'the satin follows --primary; gold is its own material',
    distinct: [
      { selector: '#fx-default .mk-vae-bookmark-body', prop: 'background-image' },
      { selector: '#fx-brand .mk-vae-bookmark-body', prop: 'background-image' },
      { selector: '#fx-gold .mk-vae-bookmark-body', prop: 'background-image' },
      { selector: '#fx-slim .mk-vae-bookmark-body', prop: 'background-image' },
      { selector: '#fx-paper .mk-vae-bookmark-body', prop: 'background-image' },
    ],
  },
  {
    label: 'reduced motion: no slide',
    run: async (page) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const d = await page.$eval('#fx-default .mk-vae-bookmark', (el) => getComputedStyle(el).transitionDuration);
      await page.emulateMedia({ reducedMotion: null });
      if (d !== '0s') throw new Error(d);
    },
  },
  {
    label: 'more contrast: solid ribbon, no sheen; the paper in its own foreground',
    run: async (page) => {
      await page.emulateMedia({ contrast: 'more' });
      const bg = await bodyStyle(page, 'default', 'background-image');
      const paper = await page.$eval('#fx-paper .mk-vae-bookmark-body', (b) => ({
        body: getComputedStyle(b).color,
        icon: getComputedStyle(b.querySelector('svg')!).color,
        kicker: getComputedStyle(b.querySelector('.mk-vae-bookmark-kicker')!).color,
      }));
      await page.emulateMedia({ contrast: null });
      if ((bg.match(/linear-gradient/g) ?? []).length !== 2 || paper.icon !== paper.body || paper.kicker !== paper.body)
        throw new Error(JSON.stringify({ bg, paper }));
    },
  },
  {
    label: 'forced colors: painted in the link color',
    run: async (page) => {
      await page.emulateMedia({ forcedColors: 'active' });
      const r = {
        adjust: await bodyStyle(page, 'default', 'forced-color-adjust'),
        image: await bodyStyle(page, 'default', 'background-image'),
        paper: await bodyStyle(page, 'paper', 'background-image'),
        kicker: await page.$eval(
          '#fx-paper .mk-vae-bookmark-kicker',
          (k) => getComputedStyle(k).color === getComputedStyle(k.parentElement!).color,
        ),
      };
      await page.emulateMedia({ forcedColors: null });
      if (r.adjust !== 'none' || r.image !== 'none' || r.paper !== 'none' || !r.kicker)
        throw new Error(JSON.stringify(r));
    },
  },
  {
    label: 'print: hidden',
    run: async (page) => {
      await page.emulateMedia({ media: 'print' });
      const d = await page.$eval('#fx-default .mk-vae-bookmark', (el) => getComputedStyle(el).display);
      await page.emulateMedia({ media: null });
      if (d !== 'none') throw new Error(d);
    },
  },
]);
