/**
 * Resolve step: review and commit, link to the question, and the 'reviewed, no change' variant.
 */
import { BatchCard } from '../../components/BatchCard.jsx';
import { Kbd } from '../../components/Kbd.jsx';

export function renderResolve(app, { t, batch, rs, tb }) {
  return (
    <section className="grid rgrid" aria-label={t.st_resolve}>
      {rs.notDone && <BatchCard batch={batch} />}
      {rs.notDone && (
        <>
          <div className="card">
            <div className="ch">
              <h2>{t.reviewCommit}</h2>
              <span className="sub">{rs.sub}</span>
            </div>
            <div className="kvl big">
              {rs.rows.map((row, index) => (
                <div key={index} className="kvr">
                  <span className="kvk">{row.k}</span>
                  <span className={'kvv ' + (row.cls || '')}>{row.v}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="col">
            <div className="card commit-card">
              <div className="ch">
                <h2>{rs.commitTitle}</h2>
              </div>
              <p className="ptxt mute">{rs.commitBody}</p>
              <div className="commit-row">
                <button className="cta commit-btn" onClick={rs.commit}>
                  <span>{rs.commitLabel}</span>
                  <Kbd inv>↵</Kbd>
                </button>
              </div>
            </div>
            <div className={'card link ' + rs.linkCls}>
              <button
                className="lt"
                onClick={rs.toggleLink}
                role="switch"
                aria-checked={rs.linkOn}
                aria-disabled={rs.linkDis}
              >
                <span className="swt" aria-hidden="true">
                  <span className="knob" />
                </span>
                <span className="ltl">{t.linkLabel}</span>
                <Kbd>L</Kbd>
              </button>
              <p className="ptxt mute">{rs.linkHelp}</p>
              {rs.showAnswer && (
                <div className="ans">
                  <div className="ansh">{t.answerPreview}</div>
                  <p className="ptxt">{rs.answer}</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
      {rs.done && (
        <div className="card donec span2">
          <div className="okc" aria-hidden="true" />
          <h2 className="dt">{rs.doneTitle}</h2>
          <p className="ds">{rs.doneSub}</p>
          {rs.doneItems && (
            <ol className="resolved-list">
              {rs.doneItems.map((doneItem) => (
                <li key={doneItem.id}>
                  <span className="mono">{doneItem.id}</span>
                  <span aria-hidden="true">—</span>
                  <strong>{doneItem.status}</strong>
                </li>
              ))}
            </ol>
          )}
          {rs.doneAns && (
            <div className="ans">
              <div className="ansh">{t.doneAns}</div>
              <p className="ptxt">{rs.answer}</p>
            </div>
          )}
          <div className="dbtns">
            <button className="cta" onClick={rs.toQueue}>
              <span>{t.cta_queue}</span>
              <Kbd inv>↵</Kbd>
            </button>
            <button className="tp" onClick={tb.audit}>
              <span>{t.auditTrail}</span>
              <Kbd>A</Kbd>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
export function renderNoChange(app, { t, nc, tb }) {
  return (
    <section className="grid rgrid" aria-label={t.st_resolve}>
      {nc.done ? (
        <div className="card donec span2">
          <div className="okc" aria-hidden="true" />
          <h2 className="dt">{nc.doneTitle}</h2>
          <p className="ds">{nc.doneSub}</p>
          <div className="dbtns">
            <button className="cta" onClick={tb.cta}>
              <span>{t.cta_queue}</span>
              <Kbd inv>↵</Kbd>
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="card">
            <div className="ch">
              <h2>{nc.title}</h2>
              <span className="sub">{nc.sub}</span>
            </div>
            <div className="kvl big">
              {nc.rows.map((row, index) => (
                <div key={index} className="kvr">
                  <span className="kvk">{row.k}</span>
                  <span className="kvv">{row.v}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="col">
            <div className="card no-change-confirm">
              <span className="reviewed-seal" aria-hidden="true">
                ✓
              </span>
              <h2>{t.reviewedNoChange}</h2>
              <p>{nc.sub}</p>
              <div className="commit-row">
                <button className="cta commit-btn" onClick={nc.commit}>
                  <span>{nc.commitLabel}</span>
                  <Kbd inv>↵</Kbd>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
