/**
 * Account menu in the header: photo, name, Settings, dataset actions and Log out.
 */
import * as React from 'react';
import { AVATAR_PHOTO, Avatar } from './Avatar.jsx';

export function ProfileMenu({ name, org, tip, settings, logout, onSettings, onLogout, dataset,
  demoProfiles, profileId, profileLabels, lang, onProfile, onAddProfile }) {
  let [open, setOpen] = React.useState(false);
  let [newName, setNewName] = React.useState('');
  let [profileError, setProfileError] = React.useState(false);
  let rootRef = React.useRef(null);
  React.useEffect(() => {
    if (!open) {
      return;
    }
    let e = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    let t = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', e);
    document.addEventListener('keydown', t, true);
    return () => {
      document.removeEventListener('mousedown', e);
      document.removeEventListener('keydown', t, true);
    };
  }, [open]);
  return (
    <div className="um" ref={rootRef}>
      <button
        className={'user ub' + (open ? ' on' : '')}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((e) => !e)}
      >
        <img className="av ph" src={AVATAR_PHOTO} alt="" />
        <span className="un">{name}</span>
        <span className="ucv" aria-hidden="true" />
      </button>
      {open && (
        <div className="umn" role="dialog" aria-label={name}>
          <div className="umo">{org}</div>
          <div className="ump">
            <Avatar tip={tip} />
            <div className="umi">
              <div className="umm">{name}</div>
              <div className="ume">{demoProfiles?.length ? profileLabels.select : 'a.analyst@statcan.gc.ca'}</div>
            </div>
          </div>
          {!!demoProfiles?.length && (
            <form className="demo-profile" onSubmit={async (event) => {
              event.preventDefault();
              const ok = await onAddProfile(newName);
              setProfileError(!ok);
              if (ok) setNewName('');
            }}>
              <label>{profileLabels.select}
                <select value={profileId} onChange={(event) => { onProfile(event.target.value); setOpen(false); }}>
                  {demoProfiles.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}
                </select>
              </label>
              <label>{profileLabels.name}
                <input value={newName} maxLength={80} required onChange={(event) => setNewName(event.target.value)} />
              </label>
              <button className="tp" type="submit">{profileLabels.add}</button>
              {profileError && <span role="alert">{profileLabels.error}</span>}
            </form>
          )}
          {dataset && (
            <div className="uma umd" role="group" aria-label={dataset.title}>
              <div className="umh">{dataset.title}</div>
              <button
                className="umb"
                onClick={() => {
                  setOpen(false);
                  dataset.onSave();
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 4h11l3 3v13H5z" />
                  <path d="M8 4v5h7V4M8 20v-6h8v6" />
                </svg>
                <span className="umbl">{dataset.save}</span>
              </button>
              <button
                className="umb danger"
                onClick={() => {
                  setOpen(false);
                  dataset.onStart();
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.6" />
                  <path d="M4 4v4.6h4.6" />
                </svg>
                <span className="umbl">{dataset.start}</span>
              </button>
            </div>
          )}
          <div className="uma">
            <button
              className="umb"
              onClick={() => {
                setOpen(false);
                if (onSettings) {
                  onSettings();
                }
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
              </svg>
              <span className="umbl">{settings}</span>
              <span className="umbc" aria-hidden="true" />
            </button>
            <button
              className="umb logout"
              onClick={() => {
                setOpen(false);
                if (onLogout) {
                  onLogout();
                }
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
                <path d="m16 16 4-4-4-4M20 12H9" />
              </svg>
              <span className="umbl">{logout}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
