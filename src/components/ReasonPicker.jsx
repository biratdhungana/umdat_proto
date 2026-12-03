/**
 * Reason-code dropdown used on the Edit step (open with a click or the R key).
 */
import * as React from 'react';
import { Kbd } from './Kbd.jsx';

export function ReasonPicker({ value, label, reasons, onPick, aria }) {
  let [open, setOpen] = React.useState(false);
  let [active, setActive] = React.useState(0);
  let rootRef = React.useRef(null);
  let listRef = React.useRef(null);
  let selectedIndex = Math.max(
    0,
    reasons.findIndex((item) => item.c === value),
  );
  React.useEffect(() => {
    if (!open) {
      return;
    }
    setActive(selectedIndex);
    let e = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', e);
    requestAnimationFrame(() => listRef.current && listRef.current.focus());
    return () => document.removeEventListener('mousedown', e);
  }, [open]);
  let pick = (e) => {
    onPick(e);
    setOpen(false);
    if (rootRef.current) {
      rootRef.current.querySelector('.rsel').focus();
    }
  };
  return (
    <div className="rdd" ref={rootRef}>
      <button
        className={'rsel' + (open ? ' on' : '')}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={aria}
        onClick={() => setOpen((e) => !e)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            event.stopPropagation();
            setOpen(true);
          }
        }}
      >
        <span className="rc mono">{value}</span>
        <span className="rn">{label}</span>
        <Kbd>R</Kbd>
        <span className="rcv" aria-hidden="true" />
      </button>
      {open && (
        <ul
          className="rlist"
          role="listbox"
          tabIndex={-1}
          ref={listRef}
          onKeyDown={(event) => {
            event.stopPropagation();
            let t = reasons.length;
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActive((e) => (e + 1) % t);
            } else {
              if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActive((e) => (e - 1 + t) % t);
              } else {
                if (event.key === 'Home') {
                  event.preventDefault();
                  setActive(0);
                } else {
                  if (event.key === 'End') {
                    event.preventDefault();
                    setActive(t - 1);
                  } else {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      pick(reasons[active].c);
                    } else {
                      if (event.key === 'Escape' || event.key === 'Tab') {
                        event.preventDefault();
                        setOpen(false);
                        rootRef.current.querySelector('.rsel').focus();
                      }
                    }
                  }
                }
              }
            }
          }}
          aria-activedescendant={'rsn-' + reasons[active].c}
        >
          {reasons.map((item, index) => (
            <li
              key={item.c}
              id={'rsn-' + item.c}
              role="option"
              aria-selected={item.c === value}
              className={
                'ropt' + (index === active ? ' hi' : '') + (item.c === value ? ' sel' : '')
              }
              onMouseEnter={() => setActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(item.c)}
            >
              <span className="rc mono">{item.c}</span>
              <span className="rn">{item.n}</span>
              <span className="rck" aria-hidden="true" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
