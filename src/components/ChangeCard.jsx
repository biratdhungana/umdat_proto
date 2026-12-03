/**
 * Card summarising the change being made (reported value → new value).
 */

export function ChangeCard({ chg }) {
  return chg ? (
    <div className="card chgcard">
      <div className="ch">
        <h2>{chg.title}</h2>
        <span className="sub">{chg.sub}</span>
      </div>
      <div className="chg-vals">
        <div className="chg-v">
          <span className="chg-k">{chg.repL}</span>
          <span className={'chg-n' + (chg.repNone ? ' none' : '')}>{chg.rep}</span>
          <span className="chg-f">{chg.field}</span>
        </div>
        <span className="chg-arrow" aria-hidden="true">
          →
        </span>
        <div className="chg-v">
          <span className="chg-k">{chg.estL}</span>
          <span className="chg-n">{chg.est}</span>
          {chg.diff ? (
            <span className="chg-f">{chg.diff}</span>
          ) : (
            <span className="chg-f">{chg.field}</span>
          )}
        </div>
      </div>
      {chg.none ? (
        <p className="chg-none">{chg.noneTxt}</p>
      ) : (
        <ol className="chg-list">
          {chg.rows.map((row) => (
            <li key={row.id} className={row.mine ? 'mine' : ''}>
              <div className="chg-l1">
                <span className="chg-when">{row.when}</span>
                <span className="chg-who">{row.who}</span>
                <span className="mono chg-id">{row.id}</span>
              </div>
              <div className="chg-l2">{row.chg}</div>
              {row.why && <div className="chg-l3">{row.why}</div>}
              {row.note && <div className="chg-l4">{row.note}</div>}
            </li>
          ))}
        </ol>
      )}
    </div>
  ) : null;
}
