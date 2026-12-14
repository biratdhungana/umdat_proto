/**
 * Impact step: what the change does to the cell and its parent cells, then the main button
 * (Continue) at the end of the page.
 */
import { BatchCard } from '../../components/BatchCard.jsx';
import { styleFromCss } from '../../utils/display.js';
import { renderStepActions } from './Toolbar.jsx';

export function renderImpact(app, { t, batch, im, tb }) {
  return (
    <section className="grid igrid" aria-label={t.st_impact}>
      <BatchCard batch={batch} />
      <div className="card">
        <div className="ch">
          <h2>{t.whatChanges}</h2>
          <span className="sub">{im.sub}</span>
        </div>
        <div className="itab">
          <div className="ir ihd" aria-hidden="true">
            <span>{t.cell}</span>
            <span className="r">{im.julH}</span>
            <span className="r">{im.nowH}</span>
            <span className="r">{im.afterH}</span>
            <span className="r">{t.mmNow}</span>
            <span className="r">{t.mmAfter}</span>
            <span className="c">{t.mmShift}</span>
          </div>
          {im.rows.map((row, index) => (
            <div key={index} className={'ir ' + row.cls}>
              <span className="two">
                <span className="l1 mono">{row.code}</span>
                <span className="l2">{row.name}</span>
              </span>
              <span className="r num mute">{row.jul}</span>
              <span className="r num">{row.now}</span>
              <span className="r num b">{row.after}</span>
              <span className="r num mute">{row.mmNow}</span>
              <span className={'r num b ' + (row.mmCls || '')}>{row.mmAfter}</span>
              <span className="mm">
                <span className="axis" style={styleFromCss(row.axisSt)} aria-hidden="true" />
                <span className="mb now" style={styleFromCss(row.stNow)} />
                <span className="mb aft" style={styleFromCss(row.stAft)} />
              </span>
            </div>
          ))}
        </div>
        <div className="lgd2">
          <span className="lg">
            <span className="sw now" aria-hidden="true" />
            <span>{t.mmNow}</span>
          </span>
          <span className="lg">
            <span className="sw aft" aria-hidden="true" />
            <span>{t.mmAfter}</span>
          </span>
        </div>
      </div>
      <div className="col">
        <div className="card leafc">
          <div className="ch">
            <h2>{t.yourCell}</h2>
          </div>
          <div className="lc1 mono">{im.leafCode}</div>
          <div className="lc2">{im.leafName}</div>
          <div className="lc3">{im.leafVar}</div>
          <div className="lcm">
            <span className="mm0">{im.mm0}</span>
            <span className="arr" aria-hidden="true">
              →
            </span>
            <span className="mm1">{im.mm1}</span>
          </div>
          <div className="lcl">
            <span>{im.lv0}</span>
            <span aria-hidden="true">→</span>
            <span>{im.lv1}</span>
          </div>
        </div>
        {im.hasQ && (
          <div className="card qmini">
            <div className="ch">
              <h2>{t.qTouches}</h2>
            </div>
            <p className="ptxt nm">{im.qSub}</p>
          </div>
        )}
        <div className="notice">
          <span className="ni" aria-hidden="true">
            i
          </span>
          <span>{im.lag}</span>
        </div>
      </div>
      {renderStepActions(tb)}
    </section>
  );
}
