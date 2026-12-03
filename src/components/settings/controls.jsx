/**
 * Small controls used on the Settings page: option groups, on/off switch and labelled rows.
 */

export function ChoiceGroup({ value, options, onPick, label }) {
  return (
    <div className="sseg" role="radiogroup" aria-label={label}>
      {options.map((item) => (
        <button
          key={item.v}
          role="radio"
          aria-checked={value === item.v}
          className={value === item.v ? 'on' : ''}
          onClick={() => value !== item.v && onPick(item.v)}
        >
          {item.l}
        </button>
      ))}
    </div>
  );
}
export function Toggle({ on, onChange, label }) {
  return (
    <button
      className={'stg' + (on ? ' on' : '')}
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
    >
      <span />
    </button>
  );
}
export function PairChoice({ value, a, b, onPick, label }) {
  return (
    <div className="sseg" role="radiogroup" aria-label={label}>
      {[a, b].map((item) => (
        <button
          key={item.v}
          role="radio"
          aria-checked={value === item.v}
          className={value === item.v ? 'on' : ''}
          onClick={() => value !== item.v && onPick(item.v)}
        >
          {item.l}
        </button>
      ))}
    </div>
  );
}
export function SettingsRow({ t: t2, d, children }) {
  return (
    <div className="srow">
      <div className="srl">
        <div className="srt">{t2}</div>
        <div className="srd">{d}</div>
      </div>
      <div className="src">{children}</div>
    </div>
  );
}
