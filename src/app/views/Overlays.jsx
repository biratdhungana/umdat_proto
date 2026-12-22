/**
 * Overlays: audit trail drawer, Jump to record, keyboard shortcuts help and confirmations.
 */
import { Kbd } from '../../components/Kbd.jsx';
import { ScrollArea } from '../../components/ScrollArea.jsx';

export function renderAuditDrawer(app, { t, au, ov }) {
  return (
    <>
      <div className="scrim" onClick={ov.closeAll} />
      <aside className="drawer log" role="dialog" aria-label={t.auditTrail}>
        <div className="dh">
          <div>
            <h2>{t.auditTrail}</h2>
            <div className="sub">{au.sub}</div>
          </div>
          {au.hasScope && (
            <div className="sseg lscope" role="radiogroup" aria-label={t.auditTrail}>
              <button
                role="radio"
                aria-checked={au.scope === 'rec'}
                className={au.scope === 'rec' ? 'on' : ''}
                onClick={au.toRec}
              >
                {au.recL}
              </button>
              <button
                role="radio"
                aria-checked={au.scope === 'all'}
                className={au.scope === 'all' ? 'on' : ''}
                onClick={au.toAll}
              >
                {au.allL}
              </button>
            </div>
          )}
          <button className="tp" onClick={ov.closeAll}>
            <span>{t.close}</span>
            <Kbd>Esc</Kbd>
          </button>
        </div>
        <div className="lg lhd" aria-hidden="true">
          <span>{au.h.when}</span>
          <span>{au.h.who}</span>
          <span>{au.h.rec}</span>
          <span>{au.h.chg}</span>
          <span>{au.h.why}</span>
        </div>
        <ScrollArea className="alist" role="table" aria-label={t.auditTrail}>
          {au.rows.map((row) => (
            <div key={row.id} className={'lg lrow ' + row.cls} role="row">
              <span className="lw" role="cell">
                <span>{row.when}</span>
                <span className="mono aid">{row.id}</span>
              </span>
              <span role="cell">{row.who}</span>
              <span className="mono lrec" role="cell">
                {row.rec}
              </span>
              <span className="lchg" role="cell">
                {row.chg}
              </span>
              <span className="lwhy" role="cell">
                {row.why}
              </span>
              {row.note && (
                <span className="lnote" role="cell">
                  {row.note}
                </span>
              )}
            </div>
          ))}
          {au.empty && <div className="empty">{au.emptyTxt}</div>}
        </ScrollArea>
      </aside>
    </>
  );
}
export function renderJump(app, { t, vm, jp, ov }) {
  return (
    <>
      <div className="scrim" onClick={ov.closeAll} />
      <div className="modal jump" role="dialog" aria-label={t.jumpTitle}>
        <div className="jin">
          <span className="ic search" aria-hidden="true" />
          <input
            className="jq"
            ref={vm.refs.jump}
            value={jp.q}
            onChange={jp.onQ}
            placeholder={t.jumpPh}
            aria-label={t.jumpPh}
            autoComplete="off"
            spellCheck={false}
          />
          <Kbd>Esc</Kbd>
        </div>
        <ScrollArea className="jl">
          {jp.items.map((item, index) => (
            <button key={index} className={'ji ' + item.cls} onClick={item.go} tabIndex={-1}>
              <span className="jk">{item.kind}</span>
              <span className="two">
                <span className="l1">{item.title}</span>
                <span className="l2">{item.sub}</span>
              </span>
            </button>
          ))}
          {jp.empty && <div className="empty">{t.noMatch}</div>}
        </ScrollArea>
      </div>
    </>
  );
}
export function renderHelp(app, { t, vm, ov }) {
  return (
    <>
      <div className="scrim" onClick={ov.closeAll} />
      <div className="modal help" role="dialog" aria-label={t.helpTitle}>
        <div className="dh">
          <h2>{t.helpTitle}</h2>
          <button className="tp" onClick={ov.closeAll}>
            <span>{t.close}</span>
            <Kbd>Esc</Kbd>
          </button>
        </div>
        <div className="hgrid">
          {vm.help.map((item, index) => (
            <div key={index} className="hg">
              <h3>{item.h}</h3>
              {item.rows.map((row, index) => (
                <div key={index} className="hrw">
                  <span className="caps">
                    {row.k.map((item, index) => (
                      <Kbd key={index}>{item}</Kbd>
                    ))}
                  </span>
                  <span>{row.l}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="hfoot">{t.synthetic}</div>
      </div>
    </>
  );
}
export function renderConfirm(app, { t, ov }) {
  return (
    <>
      <div className="scrim" onClick={ov.noConfirm} />
      <div className="modal confirm" role="alertdialog" aria-label={t.startTitle}>
        <h2>{t.startTitle}</h2>
        <p className="ptxt">{app.sharedReady ? t.sharedStartBody : t.startBody}</p>
        <div className="dbtns">
          <button className="cta" onClick={ov.noConfirm}>
            <span>{t.startNo}</span>
            <Kbd inv>↵</Kbd>
          </button>
          <button className="tp danger-out" onClick={ov.yesConfirm}>
            <span>{t.startYes}</span>
          </button>
        </div>
      </div>
    </>
  );
}
