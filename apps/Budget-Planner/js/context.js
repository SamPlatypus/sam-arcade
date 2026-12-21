// A tiny service locator so forms and views can always ask for a fresh
// render context (current state, formatters, UI state) without import cycles.

let factory = null;

export function setContextFactory(fn) {
  factory = fn;
}

export function getCtx() {
  if (!factory) throw new Error('Context factory not set');
  return factory();
}
