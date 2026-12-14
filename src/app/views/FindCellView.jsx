/**
 * Find step, cell view: the Industry × Geography cell and the units that move it (Q-07 path),
 * then the main button (Open unit) at the end of the page.
 */
import { Dot } from '../../components/Kbd.jsx';
import { styleFromCss } from '../../utils/display.js';
import { renderStepActions } from './Toolbar.jsx';

export function renderFindCell(app, { t, fc, tb }) {
  return (
    <section className="grid fcgrid" aria-label={t.st_find}>
      <div className="card">
        <div className="ch">
          <h2>{fc.title}</h2>
          <span className="sub">{fc.sub}</span>
        </div>
        <div className="kpis">
          <div className="kpi">
            <span className="kl">{t.julSA}</span>
            <span className="kv">{fc.jul}</span>
          </div>
          <div className="kpi">
            <span className="kl">{t.augSA}</span>
            <span className="kv">{fc.aug}</span>
          </div>
          <div className={'kpi ' + fc.chCls}>
            <span className="kl">{t.change}</span>
            <span className="kv">{fc.ch}</span>
            <span className="ks">{fc.chAbs}</span>
          </div>
        </div>
        {fc.changed && (
          <div className="chgnote">
            <Dot />
            <span>{fc.orig}</span>
          </div>
        )}
        <div className="ch sm">
          <h3>{t.contribTitle}</h3>
        </div>
        <div className="ctab" role="listbox" aria-label={t.contribTitle}>
          <div className="cr chd" aria-hidden="true">
            <span>{t.unit}</span>
            <span className="r">{t.contribution}</span>
            <span className="r">{t.ppShare}</span>
            <span />
            <span>{t.flag}</span>
          </div>
          {fc.rows.map((row, index) => (
            <button
              key={index}
              className={'cr crow ' + row.cls}
              onClick={row.go}
              role="option"
              tabIndex={-1}
            >
              <span className="two">
                <span className="l1">{row.name}</span>
                <span className="l2 mono">{row.ent}</span>
              </span>
              <span className="r num">{row.d}</span>
              <span className="r num mute">{row.pp}</span>
              <span className="bar">
                <span className="bf" style={styleFromCss(row.barSt)} />
              </span>
              <span>{row.hasFlag && <span className={'ftag ' + row.flCls}>{row.flag}</span>}</span>
            </button>
          ))}
        </div>
        <div className="note">{fc.note}</div>
      </div>
      <div className="col">
        <div className="card qcard">
          <div className="ch">
            <h2>{t.qTitle}</h2>
          </div>
          <div className="qq ro">
            <span className="qh">
              <span className="av d" aria-hidden="true">
                DT
              </span>
              <span className="qm">
                <span className="qf">{fc.q.from}</span>
                <span className="qt">
                  <span>{fc.q.time}</span>
                  <span className="due">{fc.q.due}</span>
                </span>
              </span>
            </span>
            <span className="qx">{fc.q.text}</span>
          </div>
        </div>
      </div>
      {renderStepActions(tb)}
    </section>
  );
}
