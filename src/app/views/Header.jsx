/**
 * Header: UMDAT brand, freeze day, clock, EN/FR and light/dark switches, profile menu.
 */
import { ProfileMenu } from '../../components/ProfileMenu.jsx';

export function renderHeader(app, { t, vm, hd, tb }) {
  return (
    <header className="hd">
      <button
        className="brand brand-home"
        onClick={vm.state.entry ? undefined : () => app.goHome()}
        aria-label={vm.state.entry ? undefined : t.home}
        disabled={!!vm.state.entry}
      >
        <span className="mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="bn">UMDAT</span>
        <span className="bs">{t.brandSub}</span>
      </button>
      {!vm.state.entry && (
        <div className="pill">
          <b>{t.freezeDay}</b>
          <span className="pipe" aria-hidden="true" />
          <span>{t.freezeMonth}</span>
        </div>
      )}
      <div className="hdr">
        {!vm.state.entry && <span className="clock">{vm.state.sharedStatus === 'local' ? t.sharedLocal : t.sharedConnected}</span>}
        {!vm.state.entry && <span className="clock">{hd.clock}</span>}
        <button
          className="seg"
          role="switch"
          aria-checked={vm.state.lang === 'fr'}
          aria-label={t.langAria}
          onClick={app.click(app.toggleLang)}
          title="Shift+L"
        >
          <span className={hd.enCls} lang="en">
            EN
          </span>
          <span className={hd.frCls} lang="fr">
            FR
          </span>
        </button>
        <button
          className="seg"
          role="switch"
          aria-checked={vm.state.dark}
          aria-label={t.themeAria}
          onClick={app.click(app.toggleDark)}
          title="Shift+D"
        >
          <span className={hd.liCls}>{t.light}</span>
          <span className={hd.dkCls}>{t.dark}</span>
        </button>
        {!vm.state.entry && (
          <ProfileMenu
            name={vm.state.profiles.find((p) => p.id === vm.state.profileId)?.name[vm.state.lang] || t.userName}
            demoProfiles={vm.state.profiles}
            profileId={vm.state.profileId}
            profileLabels={{ select: t.demoProfile, name: t.newProfile, add: t.addProfile, error: t.profileError }}
            lang={vm.state.lang}
            onProfile={(profileId) => app.setState({ profileId })}
            onAddProfile={(name) => app.addDemoProfile(name)}
            org={vm.state.lang === 'fr' ? 'Statistique Canada' : 'Statistics Canada'}
            tip={
              vm.state.lang === 'fr'
                ? 'Modifier ou ajouter une photo de profil'
                : 'Change or add profile picture'
            }
            settings={vm.state.lang === 'fr' ? 'Paramètres' : 'Settings'}
            logout={vm.state.lang === 'fr' ? 'Déconnexion' : 'Log out'}
            onSettings={() =>
              app.setState({
                settings: true,
              })
            }
            dataset={
              tb.inDataset && !vm.state.settings
                ? {
                    title: t.menuDataset,
                    save: t.saveExit,
                    start: t.startOverM,
                    onSave: tb.saveExit,
                    onStart: tb.exit,
                  }
                : null
            }
            onLogout={() => {
              app.loadT = Date.now();
              const reset = app.initState(vm.state.lang, vm.state.dark, 'login');
              if (app.sharedReady) Object.assign(reset, app.sharedSnapshot(), {
                profiles: vm.state.profiles, profileId: vm.state.profileId, sharedStatus: vm.state.sharedStatus,
              });
              app.setState(reset);
            }}
          />
        )}
      </div>
    </header>
  );
}
