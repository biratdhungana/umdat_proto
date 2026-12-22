/**
 * A dropdown of checkboxes for picking several codes (industries or provinces). Nothing picked
 * means all of them. Used on Select files and on the Queue to narrow the flags.
 * Keys pressed inside it stay inside it, so workspace shortcuts don't fire while it is open.
 */
import * as React from 'react';

export function MultiPick({ label, allLabel, manyLabel, value, options, onChange }) {
  let [open, setOpen] = React.useState(false);
  let rootRef = React.useRef(null);
  let buttonRef = React.useRef(null);
  React.useEffect(() => {
    if (!open) {
      return;
    }
    let close = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  let order = options.map((item) => item.v);
  let summary = !value.length
    ? allLabel
    : value.length <= 3
      ? value.join(', ')
      : manyLabel.replace('%1', value.length);
  let names = options
    .filter((item) => value.includes(item.v))
    .map((item) => item.v + ' ' + item.l)
    .join(', ');
  let toggle = (code) =>
    onChange(
      value.includes(code)
        ? value.filter((item) => item !== code)
        : order.filter((item) => item === code || value.includes(item)),
    );
  return (
    <div
      className="dd mpick"
      ref={rootRef}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === 'Escape' && open) {
          setOpen(false);
          if (buttonRef.current) {
            buttonRef.current.focus();
          }
        }
      }}
    >
      <button
        ref={buttonRef}
        className={'tp mpick-btn' + (value.length ? ' act' : '') + (open ? ' open' : '')}
        aria-haspopup="menu"
        aria-expanded={open}
        title={names || undefined}
        onClick={() => setOpen((item) => !item)}
      >
        <span className="mpick-label">{label}</span>
        <span className="mpick-value">{summary}</span>
        <span className="mpick-caret" aria-hidden="true" />
      </button>
      {open && (
        <div className="menu mpick-menu" role="menu" aria-label={label}>
          <button
            className={'mi row' + (value.length ? '' : ' cur')}
            role="menuitemradio"
            aria-checked={!value.length}
            onClick={() => onChange([])}
          >
            <span className="mck" aria-hidden="true" />
            <span className="mt">{allLabel}</span>
          </button>
          {options.map((item) => (
            <button
              key={item.v}
              className={'mi row' + (value.includes(item.v) ? ' cur' : '')}
              role="menuitemcheckbox"
              aria-checked={value.includes(item.v)}
              onClick={() => toggle(item.v)}
            >
              <span className="mbox" aria-hidden="true" />
              <span className="mpick-code mono">{item.v}</span>
              <span className="mpick-name">{item.l}</span>
              <span className="mn">{item.n}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
