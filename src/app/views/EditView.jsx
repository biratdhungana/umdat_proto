/**
 * Edit step: "You are changing" strip, fix options, manual value, reason code, note and the
 * complete-record editor, then the main button (Preview impact) at the end of the page.
 */
import { BatchCard } from '../../components/BatchCard.jsx';
import { ReasonPicker } from '../../components/ReasonPicker.jsx';
import { RuleChecks } from '../../components/RuleChecks.jsx';
import { renderStepActions } from './Toolbar.jsx';

export function renderEdit(app, { t, vm, batch, ed, tb }) {
  return (
    <section className="grid egrid" aria-label={t.st_edit}>
      <BatchCard batch={batch} />
      <div className="col">
        <div className="card">
          <div className="ch">
            <h2>{t.chooseFix}</h2>
            <span className="sub">{ed.sub}</span>
          </div>
          {ed.upd && (
            <div className="updnote" role="status">
              <span className="ni" aria-hidden="true">
                i
              </span>
              <span>{ed.upd}</span>
            </div>
          )}
          <div className="tgt">
            <div className="tgm">
              <span className="tgl">{t.tgtLbl}</span>
              <span className="tgv">
                {ed.tgt}
                <span className="tgmo">
                  {' · '}
                  {t.tgtMonth}
                </span>
              </span>
            </div>
            <div className="tgn">
              <span className="tgl">{t.tgtNow}</span>
              <span className="tgx mono num">{ed.tgtNow}</span>
            </div>
            {ed.tgtRef && (
              <div className="tgr">
                <span className="tgl">{t.tgtRef}</span>
                <span>{ed.tgtRef}</span>
              </div>
            )}
          </div>
          {ed.none && <p className="pick-hint">{ed.pickHint}</p>}
          <div className="olist" role="radiogroup" aria-label={t.chooseFix}>
            {ed.opts.map((opt, index) => (
              <div key={index} className={'opt ' + opt.cls}>
                <button
                  className="ob"
                  onClick={opt.go}
                  role="radio"
                  aria-checked={opt.checked}
                  tabIndex={-1}
                >
                  <span className="radio" aria-hidden="true" />
                  <span className="ot">
                    <span className="otl">
                      <span>{opt.label}</span>
                      {opt.rec && <span className="rtag">{t.recommended}</span>}
                    </span>
                    <span className="od">{opt.desc}</span>
                  </span>
                  <span className="ov num">
                    {opt.val}
                    {opt.same && <span className="ov-same">{opt.sameTxt}</span>}
                  </span>
                </button>
                {opt.showInput && (
                  <div className="mrow">
                    <label className="ml" htmlFor="umdat-man">
                      {t.manualLabel}
                    </label>
                    <input
                      id="umdat-man"
                      className="tin num"
                      ref={vm.refs.manual}
                      value={ed.manual}
                      onChange={ed.onManual}
                      placeholder={ed.manPh}
                      autoComplete="off"
                      spellCheck={false}
                      inputMode="decimal"
                    />
                    {ed.manualError && (
                      <span className="manual-error" role="alert">
                        {ed.manualError}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          {ed.hasErr && (
            <div className="err" role="alert">
              {ed.err}
            </div>
          )}
        </div>
        <div className="card">
          <div className="ch">
            <h2>{t.recordReason}</h2>
          </div>
          <div className="fld">
            <span className="fl">{t.reasonCode}</span>
            <ReasonPicker
              value={ed.rc}
              label={ed.rn}
              reasons={ed.reasons}
              onPick={ed.setReason}
              aria={t.reasonCode}
            />
          </div>
          <div className="fld">
            <label className="fl" htmlFor="umdat-note">
              {t.note}
            </label>
            <input
              id="umdat-note"
              className="tin"
              ref={vm.refs.note}
              value={ed.note}
              onChange={ed.onNote}
              placeholder={t.notePh}
              autoComplete="off"
            />
          </div>
          <div className="notice">
            <span className="ni" aria-hidden="true">
              i
            </span>
            <span>{ed.freeze}</span>
          </div>
        </div>
      </div>
      <RuleChecks rc={ed.record} t={t} firstRef={vm.refs.rec0} onDone={() => app.focusRoot()} />
      {renderStepActions(tb)}
    </section>
  );
}
