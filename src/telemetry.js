// FotoFormato telemetry.
//
// Sends first-party, cookieless events to our self-hosted Umami instance at
// /m/script.js. Every event is anonymous and carries no image data, file names
// or exact byte counts — only page, outcome and coarse size bands. See
// docs/telemetry.md for the full schema and how to read it.

export const WEBSITE_ID = 'bee79629-164b-4a12-9a91-75d3882f1d79';

const MAX_QUEUE = 40;
const queue = [];

export function track(name, data) {
  if (window.umami?.track) {
    try {
      window.umami.track(name, data);
      return;
    } catch {
      // Fall through to the queue on tracker errors.
    }
  }
  queue.push([name, data]);
  if (queue.length > MAX_QUEUE) queue.shift();
}

// Include the current page path in every event so the funnel can be read per
// landing page. The path is the only location signal we send.
export function event(name, data = {}) {
  track(name, { page: location.pathname, ...data });
}

// Coarse size bands instead of exact byte counts: same analytical power,
// smaller footprint. No file names, no dimensions, no metadata.
export function sizeBand(bytes) {
  if (bytes < 100_000) return '<100KB';
  if (bytes < 1_000_000) return '100KB-1MB';
  if (bytes < 5_000_000) return '1-5MB';
  if (bytes < 50_000_000) return '5-50MB';
  return '>50MB';
}

// Map engine error messages to a stable, non-localized reason code.
export function exportFailReason(message) {
  const text = String(message ?? '');
  if (/peso máximo|máximo con las dimensiones|aumenta el límite/i.test(text)) return 'limit_unreachable';
  if (/dimensiones|píxeles|pixeles/i.test(text)) return 'dimensions';
  if (/formato/i.test(text)) return 'format';
  if (/abrir/i.test(text)) return 'decode';
  if (/dibujar|guardar la imagen/i.test(text)) return 'encode';
  return 'other';
}

// Report Core Web Vitals as anonymous events. Performance is part of the
// product (HEIC decoding happens on-device), so LCP/INP/CLS explain abandonment.
export function initWebVitals() {
  if (typeof PerformanceObserver !== 'function') return;
  const send = (name, value) => event(name, { value: Math.round(value) });
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) send('lcp', entry.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {}
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) send('cls', entry.value * 1000);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {}
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) send('inp', entry.duration);
    }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
  } catch {}
}

// Flush anything queued before the tracker script finished loading.
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    if (!window.umami?.track) return;
    while (queue.length) {
      const [name, data] = queue.shift();
      try {
        window.umami.track(name, data);
      } catch {
        // Drop rather than retry; the page is already loaded.
      }
    }
  });
}
