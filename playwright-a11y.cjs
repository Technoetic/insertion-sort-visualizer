const { chromium } = require('playwright');
const { injectAxe, checkA11y, getViolations } = require('axe-playwright');

const BASE_URL = 'http://localhost:4178';

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

function luminance(r, g, b) {
  return [r, g, b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }).reduce((acc, c, i) => acc + c * [0.2126, 0.7152, 0.0722][i], 0);
}

function contrastRatio(rgb1, rgb2) {
  const l1 = luminance(...rgb1), l2 = luminance(...rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  let totalViolations = 0;
  let totalContrastFails = 0;

  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    // axe-core 검사
    await injectAxe(page);
    const violations = await getViolations(page, null, {
      axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'best-practice'] } }
    });

    if (violations.length > 0) {
      console.log(`\n❌ ${vp.name} axe-core violations:`);
      violations.forEach(v => {
        console.log(`  [${v.impact}] ${v.id}: ${v.description}`);
        v.nodes.slice(0, 2).forEach(n => console.log(`    -> ${n.html.substring(0, 100)}`));
      });
      totalViolations += violations.length;
    } else {
      console.log(`✅ ${vp.name} axe-core: 위반 0건`);
    }

    // WCAG 대비율 전수 검증
    const contrastFails = await page.evaluate(() => {
      function luminance(r, g, b) {
        return [r, g, b].map(c => {
          c = c / 255;
          return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        }).reduce((acc, c, i) => acc + c * [0.2126, 0.7152, 0.0722][i], 0);
      }
      function contrastRatio(rgb1, rgb2) {
        const l1 = luminance(...rgb1), l2 = luminance(...rgb2);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      }
      function parseRgb(str) {
        const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? [+m[1], +m[2], +m[3]] : null;
      }
      function getEffectiveBg(el) {
        let cur = el;
        while (cur && cur !== document.body) {
          const bg = window.getComputedStyle(cur).backgroundColor;
          const rgb = parseRgb(bg);
          if (rgb && !bg.includes(', 0)') && bg !== 'transparent' && !(rgb[0] === 0 && rgb[1] === 0 && rgb[2] === 0 && bg.includes('0)'))) {
            return rgb;
          }
          cur = cur.parentElement;
        }
        return [13, 17, 23]; // --bg-primary fallback
      }

      const sel = 'h1, h2, h3, button, label, .step-indicator, .legend-item, .pseudocode-line, .description-box, .app-title';
      const failures = [];
      for (const el of document.querySelectorAll(sel)) {
        const text = (el.innerText || '').trim();
        if (!text || text.length < 1) continue;
        const style = window.getComputedStyle(el);
        const fgRgb = parseRgb(style.color);
        if (!fgRgb) continue;
        const bgRgb = getEffectiveBg(el);
        const ratio = contrastRatio(fgRgb, bgRgb);
        const fontSize = parseFloat(style.fontSize);
        const fontWeight = parseInt(style.fontWeight) || 400;
        const isLarge = fontSize >= 18 || (fontSize >= 14 && fontWeight >= 700);
        const threshold = isLarge ? 3.0 : 4.5;
        if (ratio < threshold) {
          failures.push({
            text: text.substring(0, 40),
            tag: el.tagName,
            fg: `rgb(${fgRgb})`,
            bg: `rgb(${bgRgb})`,
            ratio: Math.round(ratio * 100) / 100,
            threshold,
          });
        }
      }
      return failures;
    });

    if (contrastFails.length > 0) {
      console.log(`\n❌ ${vp.name} 대비율 실패 ${contrastFails.length}건:`);
      contrastFails.forEach(f => console.log(`  ${f.tag} "${f.text}" fg=${f.fg} bg=${f.bg} ratio=${f.ratio} (threshold ${f.threshold})`));
      totalContrastFails += contrastFails.length;
    } else {
      console.log(`✅ ${vp.name} 대비율: 모두 통과`);
    }

    await page.close();
  }

  await browser.close();
  console.log(`\n=== 최종 결과 ===`);
  console.log(`axe-core 위반: ${totalViolations}건`);
  console.log(`대비율 실패: ${totalContrastFails}건`);
  process.exit(totalViolations + totalContrastFails === 0 ? 0 : 1);
})();
