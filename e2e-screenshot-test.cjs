const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  
  async function testViewport(name, w, h) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto('http://localhost:4176', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    
    // 초기 상태 스크린샷
    await page.screenshot({ path: `.claude/screenshots/e2e-${name}-initial.png` });
    
    // 재생 후 스크린샷
    await page.click('#btn-play');
    await page.waitForTimeout(1200);
    await page.click('#btn-play'); // 일시정지
    await page.screenshot({ path: `.claude/screenshots/e2e-${name}-playing.png` });
    
    // 끝으로 이동
    await page.click('#btn-to-end');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `.claude/screenshots/e2e-${name}-complete.png` });
    
    console.log(`${name} (${w}x${h}) 스크린샷 촬영 완료`);
    await page.close();
  }
  
  await Promise.all([
    testViewport('desktop', 1920, 1080),
    testViewport('tablet', 768, 1024),
    testViewport('mobile', 390, 844),
  ]);
  
  await browser.close();
  console.log('모든 스크린샷 저장 완료');
})();
