/**
 * Welcome page shown after sign-in, before Select files.
 */
import { ENTRY_STRINGS } from '../i18n/entryStrings.js';

export function WelcomePage({ lang, onNext }) {
  let t = ENTRY_STRINGS[lang];
  let r = new Date();
  let i = lang === 'fr' ? 'fr-CA' : 'en-CA';
  let a = new Intl.DateTimeFormat(i, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(r);
  let o = `${r.getFullYear()}-${String(r.getMonth() + 1).padStart(2, '0')}-${String(r.getDate()).padStart(2, '0')}`;
  return (
    <main className="entry-page welcome-page">
      <div className="welcome-hero">
        <div className="welcome-glow one" aria-hidden="true" />
        <div className="welcome-glow two" aria-hidden="true" />
        <div className="welcome-grid" aria-hidden="true" />
        <div className="welcome-bars left" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="welcome-bars right" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="welcome-content">
          <span className="welcome-eyebrow">{t.welcomeEyebrow}</span>
          <h1>{t.welcome}</h1>
          <span className="welcome-rule" aria-hidden="true" />
          <p>{t.welcomeBody}</p>
          <div className="welcome-ready">
            <span className="welcome-check" aria-hidden="true" />
            <span>
              <strong>{t.ready}</strong>
              <small>{t.nextBody}</small>
            </span>
          </div>
          <button className="welcome-next" onClick={onNext}>
            <span>{t.next}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <time className="welcome-cycle" dateTime={o}>
          {a}
        </time>
      </div>
    </main>
  );
}
