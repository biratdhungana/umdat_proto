/**
 * Kbd shows a keyboard key hint (for example ↵ or Esc). Dot is a small separator.
 */

export var Kbd = ({ children, inv }) => (
  <span className={'kc' + (inv ? ' inv' : '')}>{children}</span>
);
export var Dot = () => <span className="sd" aria-hidden="true" />;
