/**
 * Toolbar under the step bar: Back, Cancel, Exit/Start over, Link, Filter, Jump, Audit trail and
 * the main action button. On Find, Edit and Impact the main button sits at the end of the page
 * instead (renderStepActions), like Create queue on Select files.
 */
import { Kbd } from '../../components/Kbd.jsx';

export function renderToolbar(app, { t, vm, ov, tb }) {
  return (
    <div className="tb">
      <div className="tbg">
        <button className={'tp ' + tb.backCls} onClick={tb.back} title={tb.backTip}>
          <span>{t.back}</span>
          <Kbd>Esc</Kbd>
        </button>
        {tb.showCancel && (
          <button className={'tp ' + tb.cancelCls} onClick={tb.cancel} title={tb.cancelTip}>
            <span>{t.cancel}</span>
            <Kbd>C</Kbd>
          </button>
        )}
      </div>
      <div className="tbg r">
        {tb.isQueue && (
          <>
            <button
              className="tp reviewed-btn"
              onClick={tb.reviewNoChange}
              title={t.reviewedNoChangeTip}
            >
              <span className="reviewed-check" aria-hidden="true">
                ✓
              </span>
              <span>{tb.reviewNoChangeLabel}</span>
            </button>
            {!tb.hideComments && (
              <div className="dd">
                <button
                  className={'tp ' + tb.linkCls}
                  onClick={tb.link}
                  aria-haspopup="menu"
                  aria-expanded={tb.linkExp}
                >
                  <span>{t.linkEdit}</span>
                  <Kbd>L</Kbd>
                </button>
                {ov.linkMenu && (
                  <div className="menu" role="menu" aria-label={t.linkMenuTitle}>
                    <div className="mh">{t.linkMenuTitle}</div>
                    {vm.lm.items.map((item, index) => (
                      <button
                        key={index}
                        className={'mi ' + item.cls}
                        onClick={item.go}
                        role="menuitem"
                        tabIndex={-1}
                      >
                        <span className="mt">{item.title}</span>
                        <span className="ms">{item.sub}</span>
                      </button>
                    ))}
                    {vm.lm.empty && <div className="mempty">{t.linkMenuEmpty}</div>}
                  </div>
                )}
              </div>
            )}
            <div className="dd">
              <button
                className={'tp ' + tb.filterCls}
                onClick={tb.filter}
                aria-haspopup="menu"
                aria-expanded={tb.filterExp}
              >
                <span>{tb.filterLabel}</span>
                <Kbd>F</Kbd>
              </button>
              {ov.filterMenu && (
                <div className="menu" role="menu" aria-label={t.filter}>
                  {vm.fm.map((item, index) => (
                    <button
                      key={index}
                      className={'mi row ' + item.cls}
                      onClick={item.go}
                      role="menuitemradio"
                      aria-checked={item.checked}
                      tabIndex={-1}
                    >
                      <span className="mck" aria-hidden="true" />
                      <span className="mt">{item.label}</span>
                      <span className="mn">{item.n}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button className="tp j" onClick={tb.jump} title={t.jump} aria-label={t.jump}>
              <span className="ic search" aria-hidden="true" />
              <span className="lbl">{t.jump}</span>
              <Kbd>{vm.cmdk}</Kbd>
            </button>
          </>
        )}
        <button className="tp au" onClick={tb.audit} title={t.auditTrail} aria-label={t.auditTrail}>
          <span className="ic lines" aria-hidden="true" />
          <span className="lbl">{t.auditTrail}</span>
          <Kbd>A</Kbd>
        </button>
        {tb.hasCta && !tb.ctaAtEnd && (
          <button className="cta" onClick={tb.cta}>
            <span>{tb.ctaLabel}</span>
            <Kbd inv>↵</Kbd>
          </button>
        )}
      </div>
    </div>
  );
}

// The main action button at the end of the Find, Edit and Impact pages, under a divider line.
export function renderStepActions(tb) {
  if (!tb.hasCta) return null;
  return (
    <div className="step-actions span2">
      <button className="cta" onClick={tb.cta}>
        <span>{tb.ctaLabel}</span>
        <Kbd inv>↵</Kbd>
      </button>
    </div>
  );
}
