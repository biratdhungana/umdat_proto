/**
 * Scrollable list with an always-visible custom scrollbar (used for queues, lists and drawers).
 */
import * as React from 'react';

export function ScrollArea({ className, children, ...rest }) {
  let viewportRef = React.useRef(null);
  let trackRef = React.useRef(null);
  let [bar, setBar] = React.useState({
    visible: false,
    size: 100,
    top: 0,
  });
  let updateBar = () => {
    let e = viewportRef.current;
    if (!e) {
      return;
    }
    let t = e.scrollHeight > e.clientHeight + 1;
    let n = t ? Math.max(12, (e.clientHeight / e.scrollHeight) * 100) : 100;
    let i =
      t && e.scrollHeight > e.clientHeight
        ? (e.scrollTop / (e.scrollHeight - e.clientHeight)) * (100 - n)
        : 0;
    setBar((e) =>
      e.visible === t && Math.abs(e.size - n) < 0.1 && Math.abs(e.top - i) < 0.1
        ? e
        : {
            visible: t,
            size: n,
            top: i,
          },
    );
  };
  React.useEffect(() => {
    let e = viewportRef.current;
    if (!e) {
      return;
    }
    updateBar();
    let t = new ResizeObserver(updateBar);
    let n = new MutationObserver(updateBar);
    t.observe(e);
    n.observe(e, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    window.addEventListener('resize', updateBar);
    return () => {
      t.disconnect();
      n.disconnect();
      window.removeEventListener('resize', updateBar);
    };
  }, []);
  let c = (e) => {
    let t = viewportRef.current;
    let n = trackRef.current;
    if (!t || !n) {
      return;
    }
    let o = n.getBoundingClientRect();
    let s = (o.height * bar.size) / 100;
    t.scrollTop =
      (Math.max(0, Math.min(o.height - s, e - o.top - s / 2)) / Math.max(1, o.height - s)) *
      (t.scrollHeight - t.clientHeight);
  };
  let l = (event) => {
    event.preventDefault();
    let t = (event2) => c(event2.clientY);
    let n = () => {
      document.removeEventListener('pointermove', t);
      document.removeEventListener('pointerup', n);
    };
    document.addEventListener('pointermove', t);
    document.addEventListener('pointerup', n);
  };
  return (
    <div className={'scroll-shell ' + className}>
      <div className="scroll-viewport" ref={viewportRef} onScroll={updateBar} {...rest}>
        {children}
      </div>
      {bar.visible && (
        <div
          className="persistent-scroll-track"
          ref={trackRef}
          aria-hidden="true"
          onPointerDown={(event) => c(event.clientY)}
        >
          <span
            className="persistent-scroll-thumb"
            onPointerDown={l}
            style={{
              '--scroll-size': bar.size + '%',
              '--scroll-top': bar.top + '%',
            }}
          />
        </div>
      )}
    </div>
  );
}
