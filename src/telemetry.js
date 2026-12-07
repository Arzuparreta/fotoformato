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

// Report Core Web Vitals once per page visit (on hide/unload) as anonymous
// events. Performance is part of the product (HEIC decoding happens on-device),
// so LCP/INP/CLS explain abandonment without spamming per-interaction events.
export function initWebVitals() {
  if (typeof PerformanceObserver !== 'function') return;
  const send = (name, value) => event(name, { value: Math.round(value) });
  const observers = [];
  let lcp = null;
  let clsObserved = false;
  let clsMax = 0;
  let clsSession = 0;
  let clsEntries = [];
  const interactions = new Map();
  let flushed = false;

  const observe = (options, handle) => {
    try {
      const observer = new PerformanceObserver((list) => handle(list.getEntries()));
      observer.observe(options);
      observers.push([observer, handle]);
      return true;
    } catch {
      return false;
    }
  };

  observe({ type: 'largest-contentful-paint', buffered: true }, (entries) => {
    const last = entries.at(-1);
    if (last) lcp = last.startTime;
  });

  clsObserved = observe({ type: 'layout-shift', buffered: true }, (entries) => {
    for (const entry of entries) {
      if (entry.hadRecentInput) continue;
      const first = clsEntries[0];
      const prev = clsEntries.at(-1);
      if (first && prev && entry.startTime - prev.startTime < 1000 && entry.startTime - first.startTime < 5000) {
        clsSession += entry.value;
        clsEntries.push(entry);
      } else {
        clsSession = entry.value;
        clsEntries = [entry];
      }
      if (clsSession > clsMax) clsMax = clsSession;
    }
  });

  observe({ type: 'event', buffered: true, durationThreshold: 40 }, (entries) => {
    for (const entry of entries) {
      if (!entry.interactionId) continue;
      const prev = interactions.get(entry.interactionId) ?? 0;
      if (entry.duration > prev) interactions.set(entry.interactionId, entry.duration);
    }
  });

  const flush = () => {
    if (flushed) return;
    flushed = true;
    for (const [observer, handle] of observers) {
      try {
        const pending = observer.takeRecords?.();
        if (pending?.length) handle(pending);
      } catch {}
      try {
        observer.disconnect();
      } catch {}
    }
    if (lcp !== null) send('lcp', lcp);
    if (clsObserved) send('cls', clsMax * 1000);
    if (interactions.size > 0) {
      const durations = [...interactions.values()].sort((a, b) => b - a);
      const inp = durations[Math.min(durations.length - 1, Math.floor(durations.length / 50))];
      send('inp', inp);
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
  window.addEventListener('pagehide', flush);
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
