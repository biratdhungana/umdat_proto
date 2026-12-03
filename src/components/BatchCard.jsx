/**
 * Card listing the flags in a batch (when several flags are worked on together).
 */
import { ScrollArea } from './ScrollArea.jsx';

export function BatchCard({ batch }) {
  return !batch || !batch.items.length ? null : (
    <div className="card batch-card span2">
      <div className="ch">
        <h2>{batch.title}</h2>
        <span className="sub">
          {batch.count}
          {' · '}
          {batch.sub}
        </span>
      </div>
      <ScrollArea className="batch-list" role="listbox" aria-label={batch.title}>
        {batch.items.map((item) => (
          <div
            key={item.id}
            className={'batch-item ' + item.cls + (item.edit ? ' has-action' : '')}
          >
            <button
              className={'batch-item-main' + (item.change ? ' has-change' : '')}
              onClick={item.go}
              role="option"
              aria-selected={item.current}
            >
              <span className="row-checkbox checked" aria-hidden="true" />
              <span className="two">
                <span className="l1">{item.name}</span>
                <span className="l2 mono">
                  {item.id}
                  {' · '}
                  {item.ent}
                </span>
              </span>
              <span className="two">
                <span className="l1 mono">{item.cell}</span>
                <span className="l2">{item.v}</span>
              </span>
              {item.change && (
                <span className="two batch-change">
                  <span className="l1 mono">{item.change}</span>
                  <span className="l2">{item.reason}</span>
                </span>
              )}
              <span className={'pri ' + item.priCls}>{item.pri}</span>
            </button>
            {item.edit && (
              <button className="batch-undo" onClick={item.edit}>
                <span className="undo-arrow" aria-hidden="true">
                  ↶
                </span>
                {batch.actionLabel}
              </button>
            )}
          </div>
        ))}
      </ScrollArea>
    </div>
  );
}
