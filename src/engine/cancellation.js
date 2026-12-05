export function checkAbort(signal) {
  if (signal && signal.aborted) throw new DOMException('The operation was cancelled.', 'AbortError');
}
