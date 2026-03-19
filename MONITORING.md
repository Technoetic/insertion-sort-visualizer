# Production Monitoring System

프로덕션 모니터링 시스템으로 삽입정렬 튜토리얼 애플리케이션의 성능, 오류, 세션 정보를 추적합니다.

## 아키텍처

### 1. 클라이언트 사이드 모니터링 (`src/js/monitor.js`)

정적 웹앱이므로 서버 없이 클라이언트에서 모니터링 데이터를 수집합니다.

#### A. Web Vitals 성능 추적

- **Navigation Timing**: TTFB, DOM Content Loaded, Page Load
- **Paint Timing**: First Paint (FP), First Contentful Paint (FCP)
- **Largest Contentful Paint (LCP)**: 가장 큰 콘텐츠 렌더링 시간
- **Cumulative Layout Shift (CLS)**: 레이아웃 변경 추적
- **Resource Timing**: 리소스 로딩 시간 요약

#### B. 에러 트래킹

```javascript
// 캡처되는 에러 타입
- Uncaught JavaScript Errors (런타임 에러)
- Unhandled Promise Rejections (Promise 거부)
- console.error() 호출
```

각 에러는 다음 정보를 포함합니다:
- 에러 메시지
- 파일 경로 및 라인 번호
- 스택 트레이스
- 타임스탐프

#### C. 런타임 메트릭

- **메모리 모니터링**: 힙 메모리 사용량 (30초마다)
- **DOM 변경 추적**: DOM Mutation 횟수 (10초마다)

#### D. 세션 정보

- User Agent, 플랫폼, 언어
- 온라인 상태 및 변경 이벤트
- 뷰포트 크기
- 가시성 상태 변경

### 2. GitHub Actions CI 모니터링 (`.github/workflows/deploy.yml`)

#### 테스트 파이프라인
- Unit Tests (Vitest)
- 코드 커버리지 확인 (95%+ threshold)

#### 빌드 및 Lighthouse CI
- Vite 빌드 검증
- Lighthouse 성능 점수 (90%+)
- 접근성 점수 (100%)

#### 배포 후 헬스체크
- GitHub Pages 배포 가능성 확인
- 응답 코드 검증 (HTTP 200)
- 재시도 로직 (5회, 10초 간격)

## 모니터링 활성화

모니터링은 **프로덕션 환경에서만 자동 활성화**됩니다:

```javascript
// src/js/monitor.js
const isProduction = !window.location.hostname.includes('localhost') && 
                     !window.location.hostname.includes('127.0.0.1');

if (isProduction) {
  // 모니터링 초기화
  initMonitoring();
}
```

### 개발 환경에서 모니터링 활성화

개발 중 모니터링을 테스트하려면:

```bash
# 방법 1: localhost에서 테스트 (자동 비활성화)
npm run dev

# 방법 2: 프로덕션 빌드 로컬 배포
npm run build
npx serve dist
```

## 콘솔 로그 형식

모든 모니터링 데이터는 콘솔에 표준 형식으로 출력됩니다:

```
[Monitor:Perf] Navigation Timing: {TTFB: 50, DOMContentLoaded: 800, PageLoad: 1200}
[Monitor:Perf] FCP: 450 ms
[Monitor:Perf] LCP: 1100 ms
[Monitor:Error] {type: 'uncaught-error', message: '...', ...}
[Monitor:Session] {userAgent: '...', platform: '...', ...}
[Monitor:Memory] {usedJSHeapSize: '25 MB', ...}
[Monitor:DOM] Mutations in last 10s: 42
```

### 브라우저 DevTools에서 확인

1. 배포된 GitHub Pages 사이트 방문
2. F12 (DevTools) 열기 → Console 탭
3. `[Monitor*` 필터링하여 모니터링 데이터 확인

## 통합 포인트

### 1. index.html
```html
<script type="module" src="/src/js/monitor.js"></script>
<script type="module" src="/src/js/main.js"></script>
```

monitor.js는 main.js보다 먼저 로드되어 초기화됩니다.

### 2. 빌드 파이프라인 (Vite)

Vite는 모니터링 코드를 메인 번들에 포함시킵니다:
- 크기 오버헤드: ~2KB (minified + gzipped)

### 3. GitHub Actions 배포

```yaml
- Health Check - GitHub Pages        # 배포 확인
- Health Check - Monitoring Script   # 빌드 검증
```

## 데이터 저장 및 분석

현재 시스템은 **콘솔 로그 기반**입니다.

### 다음 단계 (선택사항)

프로덕션 모니터링을 확대하려면:

1. **Sentry / LogRocket**: 에러 추적 서비스 통합
2. **Google Analytics**: 성능 메트릭 자동 보고
3. **Custom Logger**: 서드파티 로깅 백엔드 구축
   ```javascript
   // 예: Datadog, New Relic, etc.
   if (window.__MONITOR_ENDPOINT__) {
     fetch(window.__MONITOR_ENDPOINT__, {
       method: 'POST',
       body: JSON.stringify(metricsData)
     });
   }
   ```

## 파일 구조

```
c:\Users\Admin\Desktop\인서트\
├── src/
│   └── js/
│       ├── monitor.js              ← 모니터링 시스템
│       ├── main.js                 ← 애플리케이션 진입점
│       └── ...
├── .github/
│   └── workflows/
│       └── deploy.yml              ← CI/CD + 헬스체크
├── index.html                      ← monitor.js import
└── MONITORING.md                   ← 이 파일
```

## 체크리스트

- [x] monitor.js 생성 (Web Vitals + 에러 모니터링)
- [x] index.html에 monitor.js import 추가
- [x] GitHub Actions 헬스체크 추가
- [x] npm run build 성공 확인
- [x] 모니터링 문서화

## 문제 해결

### 모니터링이 활성화되지 않음
```javascript
// Console에서 확인
window.location.hostname
// 'localhost' 또는 '127.0.0.1'이면 자동 비활성화
```

### 특정 메트릭이 표시되지 않음
- PerformanceObserver 지원 여부 확인 (구식 브라우저)
- 메트릭은 페이지 로드 후 생성됨

### 에러 로그가 과다함
- monitor.js는 모든 console.error() 감시
- 불필요한 로그는 application code에서 필터링 필요

---

**마지막 업데이트**: 2026-03-19
