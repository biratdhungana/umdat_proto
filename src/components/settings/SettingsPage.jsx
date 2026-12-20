/**
 * Settings page: Profile, My industries and provinces (the saved queue scope), Display
 * (language, theme, text size, row density) and Keyboard.
 */
import * as React from 'react';
import { Avatar } from '../Avatar.jsx';
import { Kbd } from '../Kbd.jsx';
import { ChoiceGroup, PairChoice, SettingsRow, Toggle } from './controls.jsx';
import { INDUSTRIES, PROVINCES, PROVINCE_ORDER, SECTORS } from '../../data/reference.js';
import { SETTINGS_STRINGS } from '../../i18n/settingsStrings.js';

// A full-width settings row with a grid of checkboxes, one per option, and a Select all link.
// The last option that is on can't be turned off, so an assignment is never empty.
function CheckGridRow({ title, desc, allLabel, options, value, onChange }) {
  let order = options.map((o) => o.v);
  return (
    <div className="srow swide">
      <div className="srl">
        <div className="srt">{title}</div>
        <div className="srd">{desc}</div>
      </div>
      <button
        className="sall"
        disabled={value.length === order.length}
        onClick={() => onChange(order)}
      >
        {allLabel}
      </button>
      <div className="sgrid" role="group" aria-label={title}>
        {options.map((item) => {
          let on = value.includes(item.v);
          return (
            <button
              key={item.v}
              className={on ? 'on' : ''}
              role="checkbox"
              aria-checked={on}
              disabled={on && value.length === 1}
              onClick={() =>
                onChange(
                  on
                    ? value.filter((v) => v !== item.v)
                    : order.filter((v) => v === item.v || value.includes(v)),
                )
              }
            >
              <span className="schk" aria-hidden="true" />
              <span className="mono scode">{item.v}</span>
              <span className="sname">{item.l}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
export function SettingsPage({
  lang,
  dark,
  name,
  hints,
  onHints,
  onLang,
  onDark,
  onBack,
  textSize,
  onTextSize,
  assignment,
  onAssignment,
  scopeDefault,
  onScopeDefault,
}) {
  let t = SETTINGS_STRINGS[lang];
  let [prefs, setPrefs] = React.useState({
    density: 'comfy',
    k1: true,
  });
  let [section, setSection] = React.useState(0);
  let setPref = (e) => (t) =>
    setPrefs((n) => ({
      ...n,
      [e]: t,
    }));
  let sectionIds = ['set-profile', 'set-scope', 'set-display', 'set-keys'];
  let goToSection = (e) => {
    setSection(e);
    let t = document.getElementById(sectionIds[e]);
    if (t) {
      t.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };
  return (
    <section className="set" aria-label={t.title}>
      <div className="setbar">
        <button className="tp" onClick={onBack}>
          <span className="sbk" aria-hidden="true" />
          <span>{t.back}</span>
          <Kbd>{t.esc}</Kbd>
        </button>
      </div>
      <div className="setwrap">
        <aside className="setnav">
          <h1>{t.title}</h1>
          <p>{t.sub}</p>
          <nav aria-label={t.title}>
            {t.nav.map((item, index) => (
              <button
                key={item}
                className={section === index ? 'on' : ''}
                aria-current={section === index ? 'true' : undefined}
                onClick={() => goToSection(index)}
              >
                {item}
              </button>
            ))}
          </nav>
        </aside>
        <div className="setmain">
          <div className="card scard" id={sectionIds[0]}>
            <div className="ch">
              <h2>{t.profile}</h2>
            </div>
            <p className="ssub">{t.profileSub}</p>
            <div className="sprof">
              <Avatar
                big
                tip={
                  lang === 'fr'
                    ? 'Modifier ou ajouter une photo de profil'
                    : 'Change or add profile picture'
                }
              />
              <div className="kvl stack">
                <div className="kvr">
                  <span className="kvk">{t.fName}</span>
                  <span className="kvv">{name}</span>
                </div>
                <div className="kvr">
                  <span className="kvk">{t.fEmail}</span>
                  <span className="kvv">a.analyst@statcan.gc.ca</span>
                </div>
                <div className="kvr">
                  <span className="kvk">{t.fUnit}</span>
                  <span className="kvv">{t.unit}</span>
                </div>
                <div className="kvr">
                  <span className="kvk">{t.fRole}</span>
                  <span className="kvv">{t.role}</span>
                </div>
                <div className="kvr">
                  <span className="kvk">{t.fAccess}</span>
                  <span className="kvv">
                    <span className="access-list">
                      {t.access.map(([e, t]) => (
                        <span key={e} className="access-row">
                          <span className="mono">{e}</span>
                          <span>{t}</span>
                        </span>
                      ))}
                    </span>
                    <span className="access-note">{t.accessNote}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="card scard" id={sectionIds[1]}>
            <div className="ch">
              <h2>{t.scope}</h2>
            </div>
            <p className="ssub">{t.scopeSub}</p>
            <CheckGridRow
              title={t.sectors}
              desc={t.sectorsD}
              allLabel={t.selectAll}
              value={assignment.sectors}
              options={SECTORS.map((item) => ({
                v: item,
                l: INDUSTRIES[item][lang],
              }))}
              onChange={(sectors) => onAssignment({ ...assignment, sectors })}
            />
            <CheckGridRow
              title={t.provs}
              desc={t.provsD}
              allLabel={t.selectAll}
              value={assignment.provs}
              options={PROVINCE_ORDER.map((item) => ({
                v: item,
                l: PROVINCES[item][lang],
              }))}
              onChange={(provs) => onAssignment({ ...assignment, provs })}
            />
            <SettingsRow t={t.scopeDefault} d={t.scopeDefaultD}>
              <PairChoice
                label={t.scopeDefault}
                value={scopeDefault}
                a={{
                  v: 'mine',
                  l: t.scopeMine,
                }}
                b={{
                  v: 'all',
                  l: t.scopeAll,
                }}
                onPick={onScopeDefault}
              />
            </SettingsRow>
          </div>
          <div className="card scard" id={sectionIds[2]}>
            <div className="ch">
              <h2>{t.display}</h2>
            </div>
            <p className="ssub">{t.displaySub}</p>
            <SettingsRow t={t.lang} d={t.langD}>
              <PairChoice
                label={t.lang}
                value={lang}
                a={{
                  v: 'en',
                  l: 'English',
                }}
                b={{
                  v: 'fr',
                  l: 'Français',
                }}
                onPick={onLang}
              />
            </SettingsRow>
            <SettingsRow t={t.theme} d={t.themeD}>
              <PairChoice
                label={t.theme}
                value={dark ? 'd' : 'l'}
                a={{
                  v: 'l',
                  l: t.light,
                }}
                b={{
                  v: 'd',
                  l: t.dark,
                }}
                onPick={onDark}
              />
            </SettingsRow>
            <SettingsRow t={t.size} d={t.sizeD}>
              <ChoiceGroup
                label={t.size}
                value={textSize}
                options={['m', 'l', 'xl'].map((item) => ({
                  v: item,
                  l: t.sizes[item],
                }))}
                onPick={onTextSize}
              />
            </SettingsRow>
            <SettingsRow t={t.density} d={t.densityD}>
              <PairChoice
                label={t.density}
                value={prefs.density}
                a={{
                  v: 'comfy',
                  l: t.comfy,
                }}
                b={{
                  v: 'compact',
                  l: t.compact,
                }}
                onPick={setPref('density')}
              />
            </SettingsRow>
          </div>
          <div className="card scard" id={sectionIds[3]}>
            <div className="ch">
              <h2>{t.keys}</h2>
            </div>
            <SettingsRow t={t.k1} d={t.k1d}>
              <Toggle label={t.k1} on={prefs.k1} onChange={setPref('k1')} />
            </SettingsRow>
            <SettingsRow t={t.k2} d={t.k2d}>
              <Toggle label={t.k2} on={hints} onChange={onHints} />
            </SettingsRow>
          </div>
        </div>
      </div>
    </section>
  );
}
