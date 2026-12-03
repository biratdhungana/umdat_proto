/**
 * List of record rule checks (pass, fail, forced, not applicable) shown when editing a record.
 */
import * as React from 'react';
import { Kbd } from './Kbd.jsx';

export var CHECK_ICONS = {
  pass: '✓',
  fail: '✕',
  forced: '!',
  na: '–',
};
export function RuleChecks({ rc, t, firstRef, onDone }) {
  if (!rc) {
    return null;
  }
  let i = (event) => {
    if (event.key === 'Enter' || event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (onDone) {
        onDone();
      } else {
        event.currentTarget.blur();
      }
    }
  };
  return (
    <div className={'card reccard ' + rc.mode}>
      <div className="ch">
        <h2>{rc.title}</h2>
        <span className="sub">{rc.sub}</span>
        {rc.mode === 'edit' && (
          <span className="rec-key">
            <Kbd>E</Kbd>
          </span>
        )}
      </div>
      {rc.hint && <p className="rec-hint">{rc.hint}</p>}
      <div className="rtab" role="table" aria-label={rc.title}>
        <div className="rr rhd" role="row">
          <span role="columnheader">{rc.h0}</span>
          {rc.cols.map((col, index) => (
            <span key={index} className="r" role="columnheader">
              {col}
            </span>
          ))}
        </div>
        {rc.sections.map((section) => (
          <React.Fragment key={section.id}>
            <div className="rsec" role="row">
              <span role="rowheader">{section.label}</span>
            </div>
            {section.rows.map((row) => (
              <div key={row.k} className={'rr ' + row.cls} role="row">
                <span className="rlab" role="rowheader">
                  <span className="rl1">
                    <span>{row.label}</span>
                    {row.tag && <span className="rflag">{row.tag}</span>}
                  </span>
                  {row.sub && <span className="rl2">{row.sub}</span>}
                </span>
                {row.cells.map((cell, index) => (
                  <span key={index} className={'rv ' + cell.cls} role="cell">
                    {cell.t}
                  </span>
                ))}
                {row.input && (
                  <span className="rv rin" role="cell">
                    <input
                      id={row.input.id}
                      ref={row.input.first ? firstRef : undefined}
                      className={'tin num rinput ' + row.input.cls + (row.input.err ? ' bad' : '')}
                      value={row.input.value}
                      onChange={row.input.onChange}
                      onBlur={row.input.onBlur}
                      onKeyDown={i}
                      aria-label={row.input.aria}
                      autoComplete="off"
                      spellCheck={false}
                      inputMode="decimal"
                    />
                  </span>
                )}
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
      {rc.recErr && (
        <div className="manual-error rec-err" role="alert">
          {rc.recErr}
        </div>
      )}
      {rc.note && (
        <p className="recnote">
          <span className="ni" aria-hidden="true">
            i
          </span>
          <span>{rc.note}</span>
        </p>
      )}
      {rc.fail && (
        <div
          className={'rfail' + (rc.fail.forced ? ' forced' : '')}
          role={rc.fail.forced ? 'status' : 'alert'}
        >
          <div className="rft">
            <span className="rfi" aria-hidden="true">
              !
            </span>
            <strong>{rc.fail.title}</strong>
          </div>
          <p className="rfb">{rc.fail.body}</p>
          <div className="rfa">
            {rc.fail.acts.map((act) => (
              <button key={act.id} className={'rfx' + (act.rec ? ' rec' : '')} onClick={act.go}>
                <span className="rfl">
                  <span>{act.label}</span>
                  {act.rec && <span className="rtag">{t.recommended}</span>}
                </span>
                <span className="rfd">{act.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="rules">
        <div className="rules-h">
          <h3>{rc.rulesTitle}</h3>
          <span className="sub">{rc.rulesSum}</span>
        </div>
        {rc.rules.map((rule) => (
          <div key={rule.id} className={'rule-row ' + rule.st}>
            <span className="rs-ic" aria-hidden="true">
              {CHECK_ICONS[rule.st]}
            </span>
            <span className="rs-l">{rule.label}</span>
            <span className="rs-v mono">{rule.val}</span>
            <span className="rs-s">{rule.stTxt}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
