/**
 * Workflow steps, queue filters, the jump shortcut label (⌘ K on Mac, Ctrl K elsewhere) and
 * text-size scale factors.
 */

export var STEPS = ['select', 'queue', 'find', 'edit', 'impact', 'resolve'];
export var FILTERS = ['all', 'High', 'Med', 'Low', 'open', 'done'];
export var JUMP_KEY_LABEL = (function () {
  try {
    return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
  } catch {
    return false;
  }
})()
  ? '⌘ K'
  : 'Ctrl K';
export var TEXT_SCALE = {
  m: 1,
  l: 1.12,
  xl: 1.25,
};
