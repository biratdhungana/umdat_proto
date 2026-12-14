/**
 * Find step, record view: the unit's record, history and what explains the variation, then the
 * main button (Choose a fix) at the end of the page.
 */
import { BatchCard } from '../../components/BatchCard.jsx';
import { ChangeCard } from '../../components/ChangeCard.jsx';
import { Dot } from '../../components/Kbd.jsx';
import { RuleChecks } from '../../components/RuleChecks.jsx';
import { renderStepActions } from './Toolbar.jsx';

export function renderFindRecord(app, { t, batch, fr, tb }) {
  return (
    <section className="grid frgrid" aria-label={t.st_find}>
      <BatchCard batch={batch} />
      <div className="card uhead span2">
        <div className="uh1">
          <span className={'pri ' + fr.priCls}>{fr.pri}</span>
          <span className="ftype">{fr.type}</span>
          <span className="mono fid">{fr.id}</span>
          {fr.via && <span className="tag">{fr.viaTxt}</span>}
          {fr.isRes && <span className="tag ok">{fr.resTxt}</span>}
          {fr.upd && <span className="tag upd">{fr.upd}</span>}
          <span className="raised">{fr.raised}</span>
        </div>
        <div className="uname">{fr.name}</div>
        <div className="umeta">
          <span className="mono">{fr.ent}</span>
          <span className="dot" aria-hidden="true" />
          <span>{fr.cellTxt}</span>
          <span className="dot" aria-hidden="true" />
          <span>{fr.varTxt}</span>
        </div>
        {fr.also && (
          <div className="also">
            <span className="also-t">{fr.also.title}</span>
            {fr.also.items.map((item) => (
              <button key={item.id} className="also-i" onClick={item.go}>
                <span className="mono">{item.id}</span>
                <span>{item.type}</span>
                <span className={'stt ' + item.stCls}>
                  <Dot />
                  {item.status}
                </span>
                <span className="also-go">
                  {item.label}
                  <span aria-hidden="true">{' →'}</span>
                </span>
              </button>
            ))}
            {fr.also.same && <span className="also-s">{fr.also.same}</span>}
          </div>
        )}
      </div>
      <RuleChecks rc={fr.record} t={t} />
      <div className="col">
        <div className="card">
          <div className="ch">
            <h2>{t.whatFound}</h2>
          </div>
          <div className="rule">
            <span className="rl">{t.rule}</span>
            <span>{fr.rule}</span>
          </div>
          <p className="ptxt">{fr.found}</p>
          <div className="eff">
            <span className="effl">{fr.effLabel}</span>
            <span className="effv">{fr.effect}</span>
          </div>
        </div>
        <ChangeCard chg={fr.chg} />
        <div className="card">
          <div className="ch">
            <h2>{t.history}</h2>
            <span className="sub">{t.histSub}</span>
          </div>
          <div className="htab">
            <div className="hr hhd">
              <span>{t.month}</span>
              {fr.cols.map((col, index) => (
                <span key={index} className="r">
                  {col}
                </span>
              ))}
            </div>
            {fr.rows.map((row, index) => (
              <div key={index} className={'hr ' + row.cls}>
                <span className="mo">{row.m}</span>
                {row.cells.map((cell, index) => (
                  <span key={index} className={'hv ' + cell.cls}>
                    {cell.t}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="legend">
            <span className="sw out" aria-hidden="true" />
            <span>{fr.legend}</span>
          </div>
        </div>
      </div>
      {renderStepActions(tb)}
    </section>
  );
}
