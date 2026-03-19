/**
 * Production Monitoring System
 * Web Vitals + Error Tracking for Static Web Apps
 */

// ==========================================
// Web Vitals Performance Monitoring
// ==========================================

function initPerformanceMonitoring() {
  if (!window.performance) return;

  // Track Navigation Timing metrics
  window.addEventListener('load', () => {
    const timing = performance.getEntriesByType('navigation')[0];
    if (timing) {
      const metrics = {
        TTFB: Math.round(timing.responseStart - timing.requestStart),
        DOMContentLoaded: Math.round(timing.domContentLoadedEventEnd - timing.fetchStart),
        PageLoad: Math.round(timing.loadEventEnd - timing.fetchStart),
      };
      console.info('[Monitor:Perf] Navigation Timing:', metrics);
    }
  });

  // Track Paint Timing (FCP, LCP)
  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          console.info('[Monitor:Perf] FCP:', Math.round(entry.startTime), 'ms');
        }
        if (entry.name === 'first-paint') {
          console.info('[Monitor:Perf] FP:', Math.round(entry.startTime), 'ms');
        }
      }
    });
    observer.observe({ type: 'paint', buffered: true });
  } catch (e) {
    // PerformanceObserver not supported
  }

  // Track LCP (Largest Contentful Paint)
  try {
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      console.info('[Monitor:Perf] LCP:', Math.round(lastEntry.renderTime || lastEntry.loadTime), 'ms');
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (e) {
    // LCP not supported
  }

  // Track CLS (Cumulative Layout Shift)
  try {
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          console.info('[Monitor:Perf] CLS:', entry.value.toFixed(3));
        }
      }
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });
  } catch (e) {
    // CLS not supported
  }

  // Resource Timing Summary
  window.addEventListener('load', () => {
    setTimeout(() => {
      const resources = performance.getEntriesByType('resource');
      const summary = {
        totalCount: resources.length,
        totalDuration: Math.round(resources.reduce((sum, r) => sum + r.duration, 0)),
        avgDuration: Math.round(resources.reduce((sum, r) => sum + r.duration, 0) / resources.length),
      };
      console.info('[Monitor:Perf] Resources:', summary);
    }, 0);
  });
}

// ==========================================
// Error Tracking
// ==========================================

function initErrorMonitoring() {
  // Capture uncaught JavaScript errors
  window.addEventListener('error', (event) => {
    const errorData = {
      type: 'uncaught-error',
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      stack: event.error?.stack,
      timestamp: new Date().toISOString(),
    };
    console.error('[Monitor:Error]', errorData);
  });

  // Capture unhandled Promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    const errorData = {
      type: 'unhandled-promise-rejection',
      reason: event.reason,
      promise: event.promise,
      timestamp: new Date().toISOString(),
    };
    console.error('[Monitor:Error]', errorData);
  });

  // Monitor console errors
  const originalError = console.error;
  console.error = function (...args) {
    console.error('[Monitor:Console.Error]', {
      args: args,
      timestamp: new Date().toISOString(),
    });
    originalError.apply(console, args);
  };
}

// ==========================================
// Runtime Metrics
// ==========================================

function initRuntimeMetrics() {
  // Memory monitoring (if available)
  if (performance.memory) {
    setInterval(() => {
      const memory = performance.memory;
      console.info('[Monitor:Memory]', {
        usedJSHeapSize: Math.round(memory.usedJSHeapSize / 1048576) + ' MB',
        totalJSHeapSize: Math.round(memory.totalJSHeapSize / 1048576) + ' MB',
        jsHeapSizeLimit: Math.round(memory.jsHeapSizeLimit / 1048576) + ' MB',
      });
    }, 30000); // Every 30 seconds
  }

  // Track DOM mutation count (potential performance issue)
  let mutationCount = 0;
  try {
    const observer = new MutationObserver(() => {
      mutationCount++;
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
    });
    
    setInterval(() => {
      if (mutationCount > 0) {
        console.info('[Monitor:DOM] Mutations in last 10s:', mutationCount);
        mutationCount = 0;
      }
    }, 10000);
  } catch (e) {
    // MutationObserver not supported
  }
}

// ==========================================
// Session Info
// ==========================================

function logSessionInfo() {
  const sessionInfo = {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    online: navigator.onLine,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
    timestamp: new Date().toISOString(),
  };
  console.info('[Monitor:Session]', sessionInfo);

  // Monitor connectivity changes
  window.addEventListener('online', () => {
    console.info('[Monitor:Session] Online status changed: ONLINE');
  });
  window.addEventListener('offline', () => {
    console.warn('[Monitor:Session] Online status changed: OFFLINE');
  });

  // Monitor visibility changes
  document.addEventListener('visibilitychange', () => {
    console.info('[Monitor:Session] Visibility changed:', document.visibilityState);
  });
}

// ==========================================
// Initialization
// ==========================================

export function initMonitoring() {
  // Only initialize monitoring in production (deployed via GitHub Pages)
  const isProduction = !window.location.hostname.includes('localhost') && 
                       !window.location.hostname.includes('127.0.0.1');
  
  if (isProduction) {
    console.info('[Monitor] Initializing production monitoring...');
    initPerformanceMonitoring();
    initErrorMonitoring();
    initRuntimeMetrics();
    logSessionInfo();
    console.info('[Monitor] Monitoring initialized successfully');
  } else {
    console.info('[Monitor] Development mode detected - monitoring disabled');
  }
}

// Auto-initialize on import
initMonitoring();
