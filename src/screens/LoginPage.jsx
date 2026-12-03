/**
 * Sign-in page. The demo credentials are pre-filled (a.analyst@statcan.gc.ca / 1234).
 */
import * as React from 'react';
import { ENTRY_STRINGS } from '../i18n/entryStrings.js';

export function LoginPage({ lang, onLogin }) {
  let t = ENTRY_STRINGS[lang];
  let [username, setUsername] = React.useState('a.analyst@statcan.gc.ca');
  let [password, setPassword] = React.useState('1234');
  let [showPassword, setShowPassword] = React.useState(false);
  let [invalid, setInvalid] = React.useState(false);
  return (
    <main className="entry-page login-page">
      <div className="login-shell">
        <div className="login-context">
          <span className="entry-kicker">UMDAT</span>
          <h1>{t.signInSub}</h1>
          <p>{t.help}</p>
          <div className="secure-label">
            <span className="lock-icon" aria-hidden="true" />
            <span>{t.secure}</span>
          </div>
          <div className="login-bars" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
        <form
          className="card login-card"
          onSubmit={(event) => {
            event.preventDefault();
            if (
              username.trim().toLowerCase() === 'a.analyst@statcan.gc.ca' &&
              password === '1234'
            ) {
              onLogin();
            } else {
              setInvalid(true);
            }
          }}
        >
          <div className="login-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <h2>{t.signIn}</h2>
          <p>{t.signInSub}</p>
          <label className="login-field">
            <span>{t.username}</span>
            <span className="login-input-wrap">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20c.6-4 3-6 7-6s6.4 2 7 6" />
              </svg>
              <input
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setInvalid(false);
                }}
                autoComplete="username"
              />
            </span>
          </label>
          <label className="login-field">
            <span>{t.password}</span>
            <span className="login-input-wrap">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <rect x="5" y="10" width="14" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setInvalid(false);
                }}
                autoComplete="current-password"
              />
              <button
                className="password-toggle"
                type="button"
                aria-label={showPassword ? t.hidePassword : t.showPassword}
                aria-pressed={showPassword}
                title={showPassword ? t.hidePassword : t.showPassword}
                onClick={() => setShowPassword((e) => !e)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                  <circle cx="12" cy="12" r="2.7" />
                  {!showPassword && <path d="m4 4 16 16" />}
                </svg>
              </button>
            </span>
          </label>
          {invalid && (
            <div className="login-error" role="alert">
              {t.invalid}
            </div>
          )}
          <button className="cta login-submit" type="submit">
            <span>{t.login}</span>
            <span aria-hidden="true">→</span>
          </button>
        </form>
      </div>
    </main>
  );
}
