/**
 * App renders the whole interface from the view model built by AppController.
 * The header, toolbar, each workflow step and the overlays are drawn by functions in ./views/,
 * called in place below. Behaviour (what buttons and keys do) lives in AppController.
 */
import { AppController } from './AppController.js';
import { TEXT_SCALE } from './constants.js';
import { renderEdit } from './views/EditView.jsx';
import { renderFindCell } from './views/FindCellView.jsx';
import { renderFindRecord } from './views/FindRecordView.jsx';
import { renderHeader } from './views/Header.jsx';
import { renderImpact } from './views/ImpactView.jsx';
import { renderAuditDrawer, renderConfirm, renderHelp, renderJump } from './views/Overlays.jsx';
import { renderQueue } from './views/QueueView.jsx';
import { renderNoChange, renderResolve } from './views/ResolveView.jsx';
import { renderSelectFiles } from './views/SelectFilesView.jsx';
import { renderToolbar } from './views/Toolbar.jsx';
import { CanadaWordmark } from '../components/CanadaWordmark.jsx';
import { Kbd } from '../components/Kbd.jsx';
import { SettingsPage } from '../components/settings/SettingsPage.jsx';
import { LoginPage } from '../screens/LoginPage.jsx';
import { WelcomePage } from '../screens/WelcomePage.jsx';

export class App extends AppController {
  settingsKey = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.setState({
        settings: false,
      });
    }
  };
  render() {
    let vm = this.renderVals();
    vm.state = this.state;
    let { t, hd, tb, ov, is, q, fr, fc, ed, im, rs, nc, au, jp, ft, toast, batch } = vm;
    let resume = vm.state.resumeStep
      ? vm.steps.find((step) => step.id === vm.state.resumeStep)
      : null;
    return (
      <div
        className={
          'app ' +
          vm.ui.cls +
          (vm.state.noHints ? ' nohints' : '') +
          (vm.state.entry
            ? ' entrying'
            : vm.state.step === 'select' && !vm.state.settings
              ? ' selecting'
              : '') +
          ' ts-' +
          vm.state.textSize
        }
        style={{
          '--ts': TEXT_SCALE[vm.state.textSize] || 1,
        }}
        onClickCapture={(e) => this.guardClick(e)}
        tabIndex={0}
        ref={vm.rootRef}
        onKeyDown={vm.state.entry ? undefined : vm.state.settings ? this.settingsKey : vm.onKey}
        aria-label={t.appAria}
      >
        {renderHeader(this, {
          t,
          vm,
          hd,
          tb,
        })}
        {vm.state.sharedStatus === 'blocked' && (
          <div className="shared-warning" role="alert">
            <span>{t.sharedBlocked}</span>
            <button className="tp" onClick={() => this.reloadSharedWorkspace()}>{t.sharedReload}</button>
          </div>
        )}
        {!vm.state.settings && vm.state.entry === 'login' && (
          <LoginPage
            lang={vm.state.lang}
            onLogin={() =>
              this.setState({
                entry: 'welcome',
              })
            }
          />
        )}
        {!vm.state.settings && vm.state.entry === 'welcome' && (
          <WelcomePage
            lang={vm.state.lang}
            onNext={() =>
              this.setState({
                entry: null,
              })
            }
          />
        )}
        {!vm.state.settings && !vm.state.entry && (
          <>
            <nav className="steps" aria-label={t.stepsAria}>
              <div className="sl">
                {vm.steps.map((step) => (
                  <div key={step.n} className="si">
                    <button
                      className={'step ' + step.cls}
                      onClick={step.go}
                      aria-current={step.cur}
                      aria-disabled={step.dis}
                    >
                      <span className="sn">{step.n}</span>
                      <span className="sx">{step.label}</span>
                    </button>
                    {step.arrow && <span className="chev" aria-hidden="true" />}
                  </div>
                ))}
              </div>
              <span className="ctx">{vm.nav.ctx}</span>
            </nav>
            {!is.select &&
              renderToolbar(this, {
                t,
                vm,
                ov,
                tb,
              })}
            <main className="main">
              {is.select &&
                renderSelectFiles(this, {
                  vm,
                  resume,
                })}
              {is.queue &&
                renderQueue(this, {
                  t,
                  q,
                  tb,
                })}
              {is.findRec &&
                renderFindRecord(this, {
                  t,
                  batch,
                  fr,
                  tb,
                })}
              {is.findCell &&
                renderFindCell(this, {
                  t,
                  fc,
                  tb,
                })}
              {is.edit &&
                renderEdit(this, {
                  t,
                  vm,
                  batch,
                  ed,
                  tb,
                })}
              {is.impact &&
                renderImpact(this, {
                  t,
                  batch,
                  im,
                  tb,
                })}
              {is.resolve &&
                renderResolve(this, {
                  t,
                  batch,
                  rs,
                  tb,
                })}
              {is.resolveNoChange &&
                renderNoChange(this, {
                  t,
                  nc,
                  tb,
                })}
            </main>
          </>
        )}
        {vm.state.settings && (
          <SettingsPage
            lang={vm.state.lang}
            dark={vm.state.dark}
            name={vm.state.profiles.find((p) => p.id === vm.state.profileId)?.name[vm.state.lang] || t.userName}
            hints={!vm.state.noHints}
            onHints={(e) =>
              this.setState({
                noHints: !e,
              })
            }
            textSize={vm.state.textSize}
            onTextSize={(e) =>
              this.setState({
                textSize: e,
              })
            }
            onLang={() => this.toggleLang()}
            onDark={() => this.toggleDark()}
            onBack={() =>
              this.setState({
                settings: false,
              })
            }
          />
        )}
        <footer className="ft">
          <div className="keys">
            {!vm.state.entry &&
              ft.keys.map((key, index) => (
                <span key={index} className="kh">
                  <span className="caps">
                    {key.caps.map((cap, index) => (
                      <Kbd key={index}>{cap}</Kbd>
                    ))}
                  </span>
                  <span>{key.label}</span>
                </span>
              ))}
          </div>
          <CanadaWordmark
            label={
              vm.state.lang === 'fr'
                ? 'Symbole du gouvernement du Canada'
                : 'Symbol of the Government of Canada'
            }
          />
        </footer>
        {ov.drawer &&
          renderAuditDrawer(this, {
            t,
            au,
            ov,
          })}
        {ov.jump &&
          renderJump(this, {
            t,
            vm,
            jp,
            ov,
          })}
        {ov.help &&
          renderHelp(this, {
            t,
            vm,
            ov,
          })}
        {ov.confirm &&
          renderConfirm(this, {
            t,
            ov,
          })}
        {toast.show && (
          <div className={'toast ' + toast.cls} role="status">
            {toast.msg}
          </div>
        )}
      </div>
    );
  }
}
