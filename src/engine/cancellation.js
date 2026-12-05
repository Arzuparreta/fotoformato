export function checkAbort(signal) {
  if (signal && signal.aborted) throw new DOMException('Se ha cancelado la operación.', 'AbortError');
}
