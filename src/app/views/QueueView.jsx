/**
 * Queue step: flags and the unit head's question, the Industries and Provinces pickers, filters,
 * selection, resolved flag hiding, priority-guide links and the side panels.
 */
import { Dot, Kbd } from '../../components/Kbd.jsx';
import { MultiPick } from '../../components/MultiPick.jsx';
import { ScrollArea } from '../../components/ScrollArea.jsx';

export function renderQueue(app, { t, q, tb }) {
  return (
    <section className="grid qgrid" aria-label={t.st_queue}>
      <div className="card flags">
        <div className="queue-tabs-row">
          <div className="queue-tabs" role="tablist" aria-label={t.st_queue}>
            <button
              role="tab"
              aria-selected={q.view === 'flags'}
              className={q.view === 'flags' ? 'on' : ''}
              onClick={q.showFlags}
            >
              <span className="queue-tab-icon flag-icon" aria-hidden="true" />
              <span>{t.flaggedTab}</span>
            </button>
            <button
              role="tab"
              aria-selected={q.view === 'merged'}
              className={q.view === 'merged' ? 'on' : ''}
              onClick={q.showMerged}
            >
              <span className="queue-tab-icon table-icon" aria-hidden="true" />
              <span>{t.mergedTab}</span>
            </button>
          </div>
          <button
            className="show-hidden-resolved"
            disabled={!q.hiddenResolvedCount}
            aria-pressed={q.showHiddenResolved}
            onClick={q.toggleHiddenResolved}
          >
            {q.showHiddenResolvedLabel}
            {q.hiddenResolvedCount > 0 && ` (${q.hiddenResolvedCount})`}
          </button>
        </div>
        {q.selectionError && (
          <div className="queue-selection-error" role="alert">
            <span className="queue-error-icon" aria-hidden="true">
              !
            </span>
            <span>{q.selectionRequired}</span>
            <button onClick={tb.reviewNoChange}>
              {t.reviewedNoChange}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
        {q.view === 'flags' ? (
          <>
            <div className="ch queue-view-head">
              <h2>{q.title}</h2>
              <span className="sub">{q.sub}</span>
            </div>
            <div className={'queue-scope' + (q.area.narrowed ? ' on' : '')}>
              <span className="queue-scope-label">{q.area.label}</span>
              <MultiPick {...q.area.sectors} />
              <MultiPick {...q.area.provs} />
              {q.area.narrowed && (
                <button className="queue-scope-clear" onClick={q.area.showAll}>
                  {q.area.clear}
                </button>
              )}
            </div>
            <ScrollArea
              className="ftab"
              role="listbox"
              aria-multiselectable="true"
              aria-label={q.title}
              aria-describedby="priority-guide"
            >
              <div className="fr fhd" aria-hidden="true">
                <span />
                <span>{t.colPri}</span>
                <span>{t.colFlag}</span>
                <span>{t.colUnit}</span>
                <span>{t.colCell}</span>
                <span>{t.colVar}</span>
                <span>{t.colStatus}</span>
              </div>
              {q.rows.map((row) => (
                <div
                  key={row.id}
                  className={'fr frow ' + row.cls}
                  onClick={row.go}
                  role="option"
                  aria-selected={row.sel}
                  tabIndex={-1}
                >
                  <span className="row-checkbox" aria-hidden="true" />
                  <span>
                    <button
                      className={'pri pri-link ' + row.priCls}
                      onClick={row.priGo}
                      title={row.priTip}
                      aria-label={row.priTip}
                      aria-controls="priority-guide"
                      tabIndex={-1}
                    >
                      {row.pri}
                    </button>
                  </span>
                  <span className="two">
                    <span className="l1">{row.type}</span>
                    <span className="l2 idl">
                      <span className="mono" title={row.child ? row.sameCo : undefined}>
                        {row.child ? '↳ ' : ''}
                        {row.id}
                      </span>
                      {row.kids > 0 && (
                        <button
                          className={'kids' + (row.expanded ? ' on' : '')}
                          onClick={row.toggleKids}
                          aria-expanded={row.expanded}
                          title={row.kidsIds}
                        >
                          {row.kidsLabel}
                        </button>
                      )}
                    </span>
                  </span>
                  <span className="two">
                    <span className="l1">{row.name}</span>
                    <span className="l2 mono">{row.ent}</span>
                  </span>
                  <span className="two">
                    <span className="l1 mono">{row.cell}</span>
                    <span className="l2">{row.cellName}</span>
                  </span>
                  <span className="vv">{row.v}</span>
                  <span className="two stw">
                    <span className={'stt ' + row.stCls}>
                      <Dot />
                      {row.status}
                    </span>
                    {row.chg && <span className="l2 mono rchg">{row.chg}</span>}
                    {row.hide && (
                      <button
                        className="queue-hide"
                        onClick={(event) => {
                          event.stopPropagation();
                          row.hide();
                        }}
                      >
                        {row.hideLabel}
                      </button>
                    )}
                  </span>
                </div>
              ))}
              {q.empty && (
                <div className="empty no-flags-empty">
                  <span className="empty-check" aria-hidden="true">
                    ✓
                  </span>
                  <span>{q.emptyText}</span>
                  {q.emptyShowAll && (
                    <button className="queue-empty-all" onClick={q.area.showAll}>
                      {q.emptyShowAll}
                      <span aria-hidden="true">→</span>
                    </button>
                  )}
                </div>
              )}
            </ScrollArea>
          </>
        ) : (
          <>
            <div className="ch queue-view-head">
              <h2>{t.mergedTitle}</h2>
              <span className="sub">{t.mergedSub}</span>
              <span className="merged-note">
                <Dot />
                {t.mergedNote}
              </span>
            </div>
            <ScrollArea
              className="merged-table"
              role="listbox"
              aria-multiselectable="true"
              aria-label={t.mergedTitle}
            >
              <div className="mr mhd" aria-hidden="true">
                <span />
                <span>{t.colUnit}</span>
                <span>{t.colCell}</span>
                <span>{t.colVar}</span>
                <span className="r">{t.mergedValue}</span>
                <span>{t.colStatus}</span>
                <span>{t.mergedAction}</span>
              </div>
              {q.mergedRows.map((mergedRow) => (
                <div
                  key={mergedRow.id}
                  className={'mr mrow-full ' + mergedRow.cls}
                  onClick={mergedRow.go}
                  role="option"
                  aria-selected={mergedRow.sel}
                  tabIndex={-1}
                >
                  <span className="row-checkbox" aria-hidden="true" />
                  <span className="two">
                    <span className="l1">{mergedRow.name}</span>
                    <span className="l2 mono">{mergedRow.ent}</span>
                  </span>
                  <span className="two">
                    <span className="l1 mono">{mergedRow.cell}</span>
                    <span className="l2">{mergedRow.cellName}</span>
                  </span>
                  <span>{mergedRow.v}</span>
                  <span className="r mono">{mergedRow.value}</span>
                  <span className={'stt ' + mergedRow.stCls}>
                    <Dot />
                    {mergedRow.status}
                  </span>
                  <span className="merged-edit">
                    {t.mergedEdit}
                    <span aria-hidden="true">→</span>
                  </span>
                </div>
              ))}
            </ScrollArea>
          </>
        )}
        <div className={'selection-bar' + (q.selectedCount ? ' on' : '')} role="status">
          {q.selectedCount > 0 ? (
            <>
              <span className="selection-check" aria-hidden="true">
                ✓
              </span>
              <strong>{q.selectedLabel}</strong>
              <span className="sel-hint">{t.selectionHint}</span>
              <button className="sel-clear" onClick={q.clearSelected}>
                {t.clearSelection}
              </button>
            </>
          ) : (
            <span className="sel-hint">{q.selNone}</span>
          )}
          <button
            className={'cta sel-open' + (q.selectedCount ? '' : ' dis')}
            onClick={q.openSel}
            aria-disabled={!q.selectedCount}
          >
            <span>{q.openLabel}</span>
            <Kbd inv>↵</Kbd>
          </button>
        </div>
      </div>
      <div className="col">
        <section
          className={'card priority-guide' + (q.priFlash ? ' flash' : '')}
          id="priority-guide"
          aria-labelledby="priority-guide-title"
        >
          <div className="ch">
            <div>
              <h2 id="priority-guide-title">{t.priGuide}</h2>
              <span className="sub">{t.priGuideSub}</span>
            </div>
          </div>
          <ul>
            <li className={q.priFlash === 'High' ? 'on pHigh' : ''}>
              <span className="pri pHigh">{t.pri_High}</span>
              <p>{t.priHighWhy}</p>
            </li>
            <li className={q.priFlash === 'Med' ? 'on pMed' : ''}>
              <span className="pri pMed">{t.pri_Med}</span>
              <p>{t.priMedWhy}</p>
            </li>
            <li className={q.priFlash === 'Low' ? 'on pLow' : ''}>
              <span className="pri pLow">{t.pri_Low}</span>
              <p>{t.priLowWhy}</p>
            </li>
          </ul>
        </section>
        {!q.hideComments && (
          <div className="card qcard">
            <div className="ch">
              <h2>{t.qTitle}</h2>
              <span className="sub">{q.qCount}</span>
            </div>
            <button className={'qq ' + q.qq.cls} onClick={q.qq.go} tabIndex={-1}>
              <span className="qh">
                <span className="av d" aria-hidden="true">
                  DT
                </span>
                <span className="qm">
                  <span className="qf">{q.qq.from}</span>
                  <span className="qt">
                    <span>{q.qq.time}</span>
                    <span className="due">{q.qq.due}</span>
                  </span>
                </span>
              </span>
              <span className="qx">{q.qq.text}</span>
              <span className={'qs ' + q.qq.stCls}>
                <Dot />
                {q.qq.status}
              </span>
              {q.qq.answered && (
                <span className="qa">
                  <span className="qat">{q.qq.answer}</span>
                </span>
              )}
              {q.qq.hint && (
                <span className="qhint">
                  <Kbd>↵</Kbd>
                  <span>{t.investigate}</span>
                </span>
              )}
            </button>
          </div>
        )}
        <div className="card cyc">
          <div className="ch">
            <h2>{t.cycleTitle}</h2>
          </div>
          <div className="kvl stack">
            {q.cyc.map((item, index) => (
              <div key={index} className="kvr">
                <span className="kvk">{item.k}</span>
                <span className="kvv">{item.v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
