/**
 * Select files screen: pair two compatible files to create a validation queue, choose whether
 * it opens on the analyst's assigned industries and provinces or on all of them, or resume,
 * exit or delete work in progress.
 */
import * as React from 'react';
import { Kbd } from '../components/Kbd.jsx';
import { ScrollArea } from '../components/ScrollArea.jsx';
import {
  ALL_FILES,
  EDIT_FILES,
  FILE_COUNT,
  IN_PROGRESS,
  MATCH_KEYS,
  PERIODS,
  PROGRAMS,
} from '../data/programs.js';
import { SELECT_STRINGS } from '../i18n/selectStrings.js';
import { assignmentLabel } from '../utils/cells.js';

export function FileChoice({ item, selected, onPick, name, title, code, tag }) {
  return (
    <button
      className={'metadata-choice' + (selected ? ' selected' : '')}
      onClick={() => onPick(item.id)}
      role="radio"
      aria-checked={selected}
      name={name}
    >
      <span className="metadata-radio" aria-hidden="true" />
      <span className="metadata-copy">
        <strong>
          <span className={'tier-dot ' + item.tier} aria-hidden="true" />
          {title}
          {tag && <span className="view-tag">{tag}</span>}
        </strong>
        <span className="metadata-code mono">{code}</span>
      </span>
      <span className="metadata-size">{item.size}</span>
    </button>
  );
}
export function ProgramPeriodPickers({
  id,
  x,
  lang,
  programs,
  program,
  period,
  onProgram,
  onPeriod,
}) {
  let c = (event) => event.stopPropagation();
  return (
    <div className="pickers">
      <label className="pick" htmlFor={id + '-program'}>
        <span className="pick-label">{x.programLabel}</span>
        <span className="pick-field">
          <select
            id={id + '-program'}
            value={program}
            onChange={(event) => onProgram(event.target.value)}
            onKeyDown={c}
          >
            {programs.map((item) => (
              <option key={item.id} value={item.id}>
                {item[lang]}
              </option>
            ))}
          </select>
        </span>
      </label>
      <label className="pick" htmlFor={id + '-period'}>
        <span className="pick-label">{x.periodLabel}</span>
        <span className="pick-field">
          <select
            id={id + '-period'}
            value={period}
            onChange={(event) => onPeriod(event.target.value)}
            onKeyDown={c}
          >
            {PERIODS.map((period) => (
              <option key={period.id} value={period.id}>
                {period[lang]}
              </option>
            ))}
          </select>
        </span>
      </label>
    </div>
  );
}
export function SelectFilesScreen({
  lang,
  state,
  onFirst,
  onSecond,
  onCompat,
  onOpen,
  onResume,
  onDelete,
  resumeStage,
  onResumeActivity,
  assignment,
  scopeDefault,
}) {
  let t2 = SELECT_STRINGS[lang];
  let [scope, setScope] = React.useState(scopeDefault);
  let scopeLabel = assignmentLabel(assignment, lang);
  let [sortBy, setSortBy] = React.useState('opened');
  let [sortMenuOpen, setSortMenuOpen] = React.useState(false);
  let [checked, setChecked] = React.useState([]);
  let [confirmDelete, setConfirmDelete] = React.useState(false);
  let [switchTarget, setSwitchTarget] = React.useState(null);
  let sortMenuRef = React.useRef(null);
  let firstFile = EDIT_FILES.find((editFile) => editFile.id === state.selectFirst);
  let secondFile = ALL_FILES.find((allFile) => allFile.id === state.selectSecond);
  let [firstProgram, setFirstProgram] = React.useState(
    firstFile ? firstFile.program : EDIT_FILES[0].program,
  );
  let [firstPeriod, setFirstPeriod] = React.useState(firstFile ? firstFile.period : PERIODS[0].id);
  let [secondProgram, setSecondProgram] = React.useState(secondFile ? secondFile.program : 'pd7');
  let [search, setSearch] = React.useState('');
  let [searchOpen, setSearchOpen] = React.useState(false);
  let [secondPeriod, setSecondPeriod] = React.useState(
    secondFile ? secondFile.period : firstFile ? firstFile.period : PERIODS[0].id,
  );
  let firstOptions = EDIT_FILES.filter(
    (editFile) => editFile.program === firstProgram && editFile.period === firstPeriod,
  );
  let secondOptions = ALL_FILES.filter(
    (allFile) => allFile.program === secondProgram && allFile.period === secondPeriod,
  );
  let programCode = (t) => PROGRAMS.find((program) => program.id === t).code[lang];
  let [matchKey, setMatchKey] = React.useState('ent');
  let sharedKeys =
    firstFile && secondFile ? firstFile.keys.filter((key) => secondFile.keys.includes(key)) : [];
  let activeKey = sharedKeys.includes(matchKey) ? matchKey : sharedKeys[0];
  let compatMessage = () => {
    if (state.compat === 'checking') {
      return t2.checking;
    }
    if (state.compat === 'period') {
      return t2.periodMismatch;
    }
    if (state.compat === 'same') {
      return t2.sameFile;
    }
    if (state.compat === 'match') {
      if (!activeKey) {
        return t2.match;
      }
      let t =
        firstFile.program === secondFile.program
          ? firstFile.period === secondFile.period
            ? 'same'
            : 'period'
          : 'stat';
      return t2.matchOk
        .replace('%1', MATCH_KEYS[activeKey].short[lang])
        .replace('%2', MATCH_KEYS[activeKey][t][lang]);
    }
    if (!firstFile || !secondFile) {
      return t2.noMatch;
    }
    let n = PROGRAMS.find((program) => program.id === firstFile.program);
    let r = PROGRAMS.find((program) => program.id === secondFile.program);
    return t2.noKey
      .replace('%1', n.the[lang])
      .replace('%2', n.uses[lang])
      .replace('%3', r.the[lang])
      .replace('%4', r.uses[lang]);
  };
  let renderFileChoice = (e, t, n, r) => (
    <FileChoice
      key={e.id}
      item={e}
      selected={e.id === t}
      name={n}
      onPick={r}
      title={t2.tiers[e.tier]}
      code={programCode(e.program) + ' · ' + e.period + ' · ' + t2.tierCodes[e.tier]}
      tag={e.view ? t2.viewOnly : null}
    />
  );
  let clearSecond = () => {
    if (state.selectSecond) {
      onSecond('');
      onCompat('idle');
    }
  };
  let changeFirstProgram = (e) => {
    setFirstProgram(e);
    if (state.selectFirst) {
      onFirst('');
    }
  };
  let changeFirstPeriod = (e) => {
    setFirstPeriod(e);
    setSecondPeriod(e);
    if (state.selectFirst) {
      onFirst('');
    }
  };
  let changeSecondProgram = (e) => {
    setSecondProgram(e);
    clearSecond();
  };
  let changeSecondPeriod = (e) => {
    setSecondPeriod(e);
    clearSecond();
  };
  let fold = (e) =>
    e
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  let matchesSearch = (t) => !search.trim() || fold(t[lang]).includes(fold(search.trim()));
  let openMerges = IN_PROGRESS.filter(
    (item) => !state.completedMerges[item.id] && !state.deletedMerges[item.id],
  );
  let visibleMerges = openMerges
    .filter(matchesSearch)
    .sort((a2, b2) =>
      sortBy === 'alphabetical'
        ? a2[lang].localeCompare(b2[lang], lang)
        : new Date(b2[sortBy === 'created' ? 'createdAt' : 'openedAt']) -
          new Date(a2[sortBy === 'created' ? 'createdAt' : 'openedAt']),
    );
  let sortOptions = [
    {
      id: 'alphabetical',
      label: t2.sortAlphabetical,
    },
    {
      id: 'created',
      label: t2.sortCreated,
    },
    {
      id: 'opened',
      label: t2.sortOpened,
    },
  ];
  React.useEffect(() => {
    if (!firstFile || !secondFile) {
      return;
    }
    onCompat('checking');
    let e =
      firstFile.id === secondFile.id
        ? 'same'
        : sharedKeys.length
          ? firstFile.program !== secondFile.program && firstFile.period !== secondFile.period
            ? 'period'
            : 'match'
          : 'no-match';
    let t = setTimeout(() => onCompat(e), 850);
    return () => clearTimeout(t);
  }, [state.selectFirst, state.selectSecond, activeKey]);
  React.useEffect(() => {
    if (!sortMenuOpen) {
      return;
    }
    let e = (event) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target)) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', e);
    return () => document.removeEventListener('mousedown', e);
  }, [sortMenuOpen]);
  React.useEffect(() => {
    if (!confirmDelete && !switchTarget) {
      return;
    }
    let e = (event) => {
      if (event.key === 'Escape') {
        setConfirmDelete(false);
        setSwitchTarget(null);
      }
    };
    document.addEventListener('keydown', e);
    return () => document.removeEventListener('keydown', e);
  }, [confirmDelete, switchTarget]);
  let toggleChecked = (e) => {
    setChecked((t) => (t.includes(e) ? t.filter((item) => item !== e) : t.concat(e)));
  };
  let deleteChecked = () => {
    onDelete(checked);
    setChecked([]);
    setConfirmDelete(false);
  };
  let requestResume = (e) => {
    if (resumeStage) {
      setSwitchTarget(e);
    } else {
      onResume(e);
    }
  };
  let requestCreateQueue = () => {
    if (resumeStage) {
      setSwitchTarget({ newQueue: true });
    } else {
      onOpen(scope);
    }
  };
  return (
    <section className="select-page" aria-label={t2.title}>
      <div className="select-heading">
        <div>
          <h1>{t2.title}</h1>
          <p>{t2.sub}</p>
        </div>
        <span className="select-cycle mono">SEPH · 2026-08</span>
      </div>
      {resumeStage && (
        <div className="resume-activity" role="status">
          <span className="resume-activity-icon" aria-hidden="true">
            ↗
          </span>
          <span className="resume-activity-copy">
            <strong>{t2.currentActivity}</strong>
            <span>{t2.resumeAt.replace('%1', resumeStage.n).replace('%2', resumeStage.label)}</span>
          </span>
          <button className="resume-activity-btn" onClick={onResumeActivity}>
            {t2.resumeActivity}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
      <div className="select-layout">
        <div className="card new-files">
          <div className="ch select-card-head">
            <div>
              <h2>{t2.newFile}</h2>
              <span className="sub">{t2.newSub}</span>
            </div>
            <span className="file-count">
              {FILE_COUNT} {t2.files}
            </span>
          </div>
          <div className="pair-grid">
            <div className="file-column">
              <div className="file-column-head">
                <span className="pair-number">1</span>
                <div>
                  <h3>{t2.first}</h3>
                  <p>{t2.firstHint}</p>
                </div>
              </div>
              <ProgramPeriodPickers
                id="first"
                x={t2}
                lang={lang}
                programs={PROGRAMS.filter((program) => program.access === 'edit')}
                program={firstProgram}
                period={firstPeriod}
                onProgram={changeFirstProgram}
                onPeriod={changeFirstPeriod}
              />
              <ScrollArea className="metadata-list" role="radiogroup" aria-label={t2.first}>
                {firstOptions.map((item) =>
                  renderFileChoice(item, state.selectFirst, 'first-file', onFirst),
                )}
              </ScrollArea>
              <p className="tier-note">{t2.editNote}</p>
            </div>
            <div className={'file-column second' + (firstFile ? '' : ' disabled')}>
              <div className="file-column-head">
                <span className="pair-number">2</span>
                <div>
                  <h3>{t2.second}</h3>
                  <p>{t2.secondHint}</p>
                </div>
              </div>
              {firstFile ? (
                <>
                  <ProgramPeriodPickers
                    id="second"
                    x={t2}
                    lang={lang}
                    programs={PROGRAMS}
                    program={secondProgram}
                    period={secondPeriod}
                    onProgram={changeSecondProgram}
                    onPeriod={changeSecondPeriod}
                  />
                  <div className="compat-banner info">
                    <span className="banner-icon" aria-hidden="true">
                      i
                    </span>
                    <span>{t2.info}</span>
                  </div>
                  <ScrollArea className="metadata-list" role="radiogroup" aria-label={t2.second}>
                    {secondOptions.map((item) =>
                      renderFileChoice(item, state.selectSecond, 'second-file', onSecond),
                    )}
                  </ScrollArea>
                  <p className="tier-note">
                    {PROGRAMS.find((program) => program.id === secondProgram).access === 'edit'
                      ? t2.editNote
                      : t2.viewNote}
                  </p>
                </>
              ) : (
                <div className="second-placeholder">
                  <span className="placeholder-link" aria-hidden="true" />
                  <p>{t2.chooseFirst}</p>
                </div>
              )}
            </div>
          </div>
          {firstFile && secondFile && sharedKeys.length > 0 && (
            <div className="match-key">
              <label className="pick" htmlFor="match-key">
                <span className="pick-label">{t2.matchOn}</span>
                <span className="pick-field">
                  <select
                    id="match-key"
                    value={activeKey}
                    disabled={sharedKeys.length < 2}
                    onChange={(event) => setMatchKey(event.target.value)}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    {sharedKeys.map((item) => (
                      <option key={item} value={item}>
                        {MATCH_KEYS[item][lang]}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
              <p className="match-hint">{t2.matchHint}</p>
            </div>
          )}
          {state.compat !== 'idle' && (
            <div
              className={
                'compat-result ' +
                (state.compat === 'period' || state.compat === 'same' ? 'no-match' : state.compat)
              }
              role="status"
            >
              {state.compat === 'checking' ? (
                <span className="throbber" aria-hidden="true" />
              ) : (
                <span className="result-icon" aria-hidden="true" />
              )}
              <span>{compatMessage()}</span>
            </div>
          )}
          {firstFile && secondFile && (
            <div className="queue-scope-pick">
              <span className="pick-label" id="queue-scope-label">
                {t2.scopeLabel}
              </span>
              <div className="sseg" role="radiogroup" aria-labelledby="queue-scope-label">
                {['mine', 'all'].map((item) => (
                  <button
                    key={item}
                    role="radio"
                    aria-checked={scope === item}
                    className={scope === item ? 'on' : ''}
                    onClick={() => setScope(item)}
                  >
                    {item === 'mine' ? t2.scopeMine : t2.scopeAll}
                  </button>
                ))}
              </div>
              <p className="match-hint">
                {scope === 'mine' ? (
                  <>
                    {t2.scopeMineHint}{' '}
                    <span className="mono" title={scopeLabel.full}>
                      {scopeLabel.short}
                    </span>
                  </>
                ) : (
                  t2.scopeAllHint
                )}
              </p>
            </div>
          )}
          <div className="select-actions">
            <button
              className={'cta' + (state.compat === 'match' ? '' : ' dis')}
              disabled={state.compat !== 'match'}
              onClick={requestCreateQueue}
            >
              <span>{t2.continue}</span>
              <Kbd inv>↵</Kbd>
            </button>
          </div>
        </div>
        <aside className="card progress-card">
          <div className="ch progress-head">
            <div>
              <h2>{t2.inProgress}</h2>
              <span className="sub">{t2.inProgressSub}</span>
            </div>
            <div className="progress-tools">
              <button
                className={'filter-trigger' + (searchOpen || search ? ' on' : '')}
                aria-label={t2.filterLabel}
                title={t2.filterLabel}
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen((e) => !e)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 5h16l-6 7.5V19l-4-2v-4.5L4 5Z" />
                </svg>
              </button>
              <button
                className="delete-trigger"
                aria-label={t2.deleteSelected}
                title={t2.deleteSelected}
                disabled={!checked.length}
                onClick={() => setConfirmDelete(true)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5" />
                </svg>
                {checked.length > 0 && <span>{checked.length}</span>}
              </button>
              <div className="progress-sort" ref={sortMenuRef}>
                <button
                  className={'sort-trigger' + (sortMenuOpen ? ' on' : '')}
                  aria-label={t2.sort}
                  aria-haspopup="menu"
                  aria-expanded={sortMenuOpen}
                  onClick={() => setSortMenuOpen((e) => !e)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 6h16M7 12h10M10 18h4" />
                  </svg>
                </button>
                {sortMenuOpen && (
                  <div className="sort-menu" role="menu" aria-label={t2.sort}>
                    <span className="sort-label">{t2.sortBy}</span>
                    {sortOptions.map((item) => (
                      <button
                        key={item.id}
                        className={'sort-option' + (sortBy === item.id ? ' selected' : '')}
                        role="menuitemradio"
                        aria-checked={sortBy === item.id}
                        onClick={() => {
                          setSortBy(item.id);
                          setSortMenuOpen(false);
                        }}
                      >
                        <span>{item.label}</span>
                        <span className="sort-check" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          {searchOpen && (
            <div className="progress-filter">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  event.stopPropagation();
                  if (event.key === 'Escape') {
                    setSearch('');
                    setSearchOpen(false);
                  }
                }}
                placeholder={t2.filterPh}
                aria-label={t2.filterLabel}
                autoFocus
                spellCheck={false}
              />
            </div>
          )}
          {visibleMerges.length ? (
            <ScrollArea className="progress-list">
              {visibleMerges.map((item) => (
                <div
                  key={item.id}
                  className={
                    'progress-item' + (checked.includes(item.id) ? ' delete-selected' : '')
                  }
                >
                  <div className="progress-title">
                    <button
                      className="progress-checkbox"
                      role="checkbox"
                      aria-checked={checked.includes(item.id)}
                      aria-label={t2.selectDataset.replace('%1', item[lang])}
                      onClick={() => toggleChecked(item.id)}
                    >
                      <span aria-hidden="true" />
                    </button>
                    <span className="merge-icon" aria-hidden="true">
                      <span />
                      <span />
                    </span>
                    <strong>{item[lang]}</strong>
                  </div>
                  <div className="progress-meta">
                    <span>
                      {item.files} {item.files === 1 ? t2.file : t2.files}
                    </span>
                    <span>
                      {t2.progress}
                      {': '}
                      {item.flags}
                    </span>
                  </div>
                  <div className="progress-dates">
                    <span>
                      {t2.created}
                      <strong>{lang === 'fr' ? item.createdFr : item.createdEn}</strong>
                    </span>
                    <span>
                      {t2.lastOpened}
                      <strong>{lang === 'fr' ? item.dateFr : item.dateEn}</strong>
                    </span>
                  </div>
                  <div className="progress-foot">
                    <button className="resume-btn" onClick={() => requestResume(item)}>
                      {t2.resume}
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              ))}
            </ScrollArea>
          ) : (
            <div className="progress-empty">
              <span className="okc" aria-hidden="true" />
              <p>{openMerges.length ? t2.filterNone : t2.empty}</p>
            </div>
          )}
        </aside>
      </div>
      {confirmDelete && (
        <>
          <div className="delete-scrim" onClick={() => setConfirmDelete(false)} />
          <div
            className="delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-description"
          >
            <span className="delete-dialog-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" />
              </svg>
            </span>
            <div>
              <h2 id="delete-title">{t2.deleteTitle}</h2>
              <p id="delete-description">{t2.deletePrompt}</p>
              <span className="delete-count">{t2.deleteCount.replace('%1', checked.length)}</span>
            </div>
            <div className="delete-actions">
              <button className="tp" onClick={() => setConfirmDelete(false)}>
                {t2.noKeep}
              </button>
              <button className="delete-confirm" onClick={deleteChecked}>
                {t2.yesDelete}
              </button>
            </div>
          </div>
        </>
      )}
      {switchTarget && (
        <>
          <div className="delete-scrim" onClick={() => setSwitchTarget(null)} />
          <div
            className="delete-dialog switch-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="switch-title"
            aria-describedby="switch-description"
          >
            <span className="delete-dialog-icon switch-icon" aria-hidden="true">
              ↪
            </span>
            <div>
              <h2 id="switch-title">{t2.switchTitle}</h2>
              <p id="switch-description">{t2.switchPrompt}</p>
              <span className="switch-target">
                {switchTarget.newQueue ? t2.newQueueTarget : switchTarget[lang]}
              </span>
            </div>
            <div className="delete-actions">
              <button className="tp" onClick={() => setSwitchTarget(null)}>
                {t2.noResume}
              </button>
              <button
                className="switch-confirm"
                onClick={() => {
                  let e = switchTarget;
                  setSwitchTarget(null);
                  if (e) {
                    if (e.newQueue) {
                      onOpen(scope);
                    } else {
                      onResume(e);
                    }
                  }
                }}
              >
                {t2.yesSwitch}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
