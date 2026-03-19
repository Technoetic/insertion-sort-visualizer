const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  
  await page.goto('http://localhost:4176', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  
  const results = [];
  
  // 1. 초기 렌더링 확인
  const rectCount = await page.evaluate(() => document.querySelectorAll('#sort-svg rect').length);
  results.push({ test: '초기 SVG 막대 수 10개', pass: rectCount === 10 });
  
  // 2. 슈도코드 8라인 확인
  const pseudoLines = await page.evaluate(() => document.querySelectorAll('.pseudocode-line').length);
  results.push({ test: '슈도코드 8라인', pass: pseudoLines === 8 });
  
  // 3. Step 0/N (N>0) 확인
  const stepText = await page.evaluate(() => document.getElementById('step-indicator')?.textContent);
  const stepMatch = stepText?.match(/Step (\d+) \/ (\d+)/);
  results.push({ test: 'Step 지시자 표시', pass: stepMatch && parseInt(stepMatch[2]) > 0 });
  
  // 4. 재생 버튼 클릭
  await page.click('#btn-play');
  await page.waitForTimeout(1500);
  const afterPlayStep = await page.evaluate(() => document.getElementById('step-indicator')?.textContent);
  const afterMatch = afterPlayStep?.match(/Step (\d+)/);
  results.push({ test: '재생 버튼 동작 (스텝 진행)', pass: afterMatch && parseInt(afterMatch[1]) > 0 });
  
  // 5. 일시정지
  await page.click('#btn-play');
  await page.waitForTimeout(200);
  const pausedStep = await page.evaluate(() => document.getElementById('step-indicator')?.textContent);
  results.push({ test: '일시정지 동작', pass: !!pausedStep });
  
  // 6. 이전/다음 버튼
  const stepBefore = await page.evaluate(() => document.getElementById('step-indicator')?.textContent);
  await page.click('#btn-next');
  await page.waitForTimeout(200);
  const stepAfter = await page.evaluate(() => document.getElementById('step-indicator')?.textContent);
  results.push({ test: '다음 버튼 동작', pass: stepBefore !== stepAfter });
  
  // 7. 처음으로
  await page.click('#btn-to-start');
  await page.waitForTimeout(200);
  const resetStep = await page.evaluate(() => document.getElementById('step-indicator')?.textContent);
  results.push({ test: '처음으로 버튼', pass: resetStep?.includes('Step 0') });
  
  // 8. 끝으로
  await page.click('#btn-to-end');
  await page.waitForTimeout(300);
  const endStep = await page.evaluate(() => document.getElementById('step-indicator')?.textContent);
  const endMatch = endStep?.match(/Step (\d+) \/ (\d+)/);
  results.push({ test: '끝으로 버튼', pass: endMatch && endMatch[1] === endMatch[2] });
  
  // 9. 새 배열 버튼
  await page.waitForTimeout(1000); // 완료 오버레이 대기
  await page.evaluate(() => {
    const overlay = document.getElementById('completion-overlay');
    if (overlay) overlay.classList.remove('visible');
  });
  await page.click('#btn-new-array');
  await page.waitForTimeout(500);
  const newRectCount = await page.evaluate(() => document.querySelectorAll('#sort-svg rect').length);
  results.push({ test: '새 배열 생성', pass: newRectCount === 10 });
  
  // 10. 콘솔 오류 없음
  results.push({ test: '콘솔 오류 없음', pass: errors.length === 0 });
  
  console.log('\n=== E2E 테스트 결과 ===');
  let passed = 0;
  for (const r of results) {
    const icon = r.pass ? '✅' : '❌';
    console.log(`${icon} ${r.test}`);
    if (r.pass) passed++;
  }
  console.log(`\n통과: ${passed}/${results.length}`);
  if (errors.length > 0) console.log('오류:', errors);
  
  await browser.close();
  process.exit(passed === results.length ? 0 : 1);
})();
