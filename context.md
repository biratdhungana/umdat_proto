# UMDAT prototype: context for AI tools

This is the reference for the prototype: what it is, how the code is organised, where to make each kind of change, and the rules every change must follow. Read section 2 before you change anything, then the sections your change touches. If your change makes anything in this file out of date, update it in the same pull request (section 12).

## 1. What this is

UMDAT (Unified Metadata-Driven Analytical Tool) is a concept prototype built by Team COBOL for the Queen's MDPM capstone. The client is the Statistics Canada team that validates the Survey of Employment, Payrolls and Hours (SEPH). Analysts on that team check monthly survey data against administrative data during a five-day "freeze" before the numbers are published.

The prototype shows one workspace where an analyst can work through validation flags, find the cause of a problem, fix it with a documented reason, see the impact on published estimates, and leave a complete audit trail. It is keyboard-first, bilingual (English and French) and styled like Canada.ca.

- **Live site:** https://biratdhungana.github.io/umdat_proto/
- **All data is synthetic.** The keyboard help overlay (?) says it is a concept prototype, not an official Statistics Canada system.
- **Shared local workspace.** The local Vite server uses SQLite for synthetic data, profiles, saved fixes, drafts and audit entries. The static GitHub Pages build runs in browser memory and has no shared storage.
- **Desktop first, fits any window size or zoom.** The layout adapts to the window size, browser zoom and the Settings text size down to a minimum width of 880 px (about 150% zoom on a 1366 px laptop screen); below that the page scrolls sideways. On short or zoomed-in windows the main area scrolls instead of squeezing lists.

## 2. Rules for every change

1. **Prototype code lives in `src/`.** Never edit `dist/`. Never paste in a compiled `index.html` from the live site. The root `index.html` is only the page shell. The Vite configuration connects the local SQLite middleware. Outside `src/`, keep documentation accurate and update configuration when the local server requires it.
2. **Change only what the request asks for.** Don't reformat, rename or "clean up" code you were not asked to touch. Small changes are easier to review and less likely to clash with teammates' work.
3. **English and French, always.** All on-screen text lives in `src/i18n/` (and a few component files). If you add or change text, do it in both `en` and `fr`. French is machine-drafted, so mention new French text in the pull request.
4. **Keep it keyboard-first.** Don't break existing shortcuts (section 7). If you add or change one, also update the keyboard help overlay (`vmHelp` in `src/app/controller/viewModel.js`) and the footer hints (`footKeys`, same file).
5. **Synthetic data only.** Never add real Statistics Canada data, real company names, or names or details of real people, including interview or usability-test participants. The repository is public.
6. **No new libraries, outside scripts, fonts, trackers or CDN links** unless Birat approves. Government networks block many outside resources, and the prototype has to load reliably at Statistics Canada.
7. **No generative AI features in v1.** This is a deliberate product decision (section 9).
8. **Keep the Canada.ca look.** Reuse the existing CSS variables and classes in `src/styles/app.css` instead of adding new colours or fonts.
9. **Check your work.** Run `bash scripts/check.sh` if you can, and walk through the smoke-test steps your change affects (section 11). If you can't run it, the pull request runs the same checks and builds a preview link.
10. **Leave the documentation accurate.** Before you finish, check this file and the other documentation (section 12) against your change. Update anything that is now wrong or missing, such as new or renamed files, screens, shortcuts, data, decisions or smoke-test steps. The next person's AI tool will trust what it reads here.

## 3. Tech stack

- React 19 with Vite. The build produces one self-contained file, `dist/index.html`, with all JavaScript and CSS inlined.
- Plain JavaScript and JSX, no TypeScript.
- Plain CSS in `src/styles/`, with no CSS framework.
- GitHub Actions builds every pull request into a preview link and deploys `main` to GitHub Pages.

The local server uses the built-in `node:sqlite` module. Use Node.js 22.13 or newer.

Commands:

```
npm install      # once
npm run dev      # local preview at http://localhost:5173 that reloads as you edit
npm run build    # writes dist/index.html
npm run preview # serves the build locally with the shared SQLite workspace
npm run format   # formats src/ with Prettier (same settings as the existing code)
```

## 4. How the code is organised

The app is one React class component that holds all of the state, plus plain functions and components that draw the interface.

```
AppController (state and behaviour, no UI)
   └─ renderVals()  builds a "view model" (vm) for the current state
App (extends AppController)
   └─ render()      draws the header, step bar, toolbar, current step and overlays from vm
```

- `src/app/AppController.js` defines the class: initial state, lifecycle, focus handling and toasts. Its other methods are spread across `src/app/controller/*.js` and attached at the bottom of `AppController.js` with `Object.assign(AppController.prototype, ...)`. Inside any of those methods, `this` is the running app, so `this.state`, `this.setState(...)` and `this.goStep(...)` all work as usual.
- `src/app/App.jsx` renders the page. Each large piece is a function in `src/app/views/` that App calls in place, for example `renderQueue(this, { vm, t, q, batch })`. Inside a view function, `app` is the running app (what `this` is in a class method), `vm` is the view model and `t` holds the translated strings for the current language.
- **Data flows one way.** Controller methods change `this.state`. React re-renders. `renderVals()` and the `vm*` methods turn state into display values. Views read those values. To change *what a screen shows*, change the view model; to change *how it looks*, change the view.

### File map

```
context.md                     this file: the reference for people and AI tools; keep it accurate
AGENTS.md, CLAUDE.md,          short rules that AI tools load by themselves (keep the four identical)
GEMINI.md, .github/copilot-instructions.md
README.md                      overview for people
CONTRIBUTING.md                how to make a change (for non-coders)
.github/workflows/             preview link for every pull request; deploy main to GitHub Pages
.github/pull_request_template.md  checklist shown on every pull request
scripts/check.sh               the checks every pull request must pass (check-i18n.mjs compares en and fr)
.claude/                       Claude Code setup: blocked commands, the check when it finishes, verify skill
index.html                     page shell (title, fonts, #root); not the built site
src/main.jsx                   loads the CSS and mounts <App />
src/app/
  App.jsx                      top-level render: header, step bar, toolbar, steps, overlays
  AppController.js             state, lifecycle, focus, toasts; attaches the method groups below
  constants.js                 steps, queue filters, jump-key label, text-size scale
  controller/
    navigation.js              moving between steps, main Continue button, Back, Cancel, reopen, start over
    actions.js                 choosing a fix, reasons, commit (writes the audit entry), link, filters, language, theme, jump
    keyboard.js                all keyboard shortcuts (onKey, then one handler per step or menu)
    queue.js                   queue items, status, selection, narrowing to chosen industries and
                               provinces, opening rows, pointing to the priority guide, linking to
                               the question
    drafts.js                  the analyst's unsaved choices per flag, and validation
    records.js                 complete-record editing (components behind a total, prorating, rule checks)
    viewModel.js               renderVals(), toolbar, footer key hints, help overlay, jump list
    viewModelQueue.js          view model for the Queue step and batches
    viewModelFind.js           view model for Find (record and cell views) and the audit trail
    viewModelSteps.js          view model for Edit, Impact, Resolve and "reviewed, no change"
  views/
    Header.jsx                 brand, freeze day, clock, EN/FR and light/dark switches, profile menu
    Toolbar.jsx                Back, Cancel, Exit, Link, Filter, Jump, Audit, main action button;
                               renderStepActions() puts the main button at the end of Find, Edit and Impact
    SelectFilesView.jsx        connects the Select files screen to the controller
    QueueView.jsx              Queue step
    FindRecordView.jsx         Find step, record view
    FindCellView.jsx           Find step, cell view (the Q-07 path)
    EditView.jsx               Edit step
    ImpactView.jsx             Impact step
    ResolveView.jsx            Resolve step and "reviewed, no change"
    Overlays.jsx               audit trail drawer, Jump to record, keyboard help, confirmations
src/screens/
  LoginPage.jsx                sign-in (demo credentials pre-filled)
  WelcomePage.jsx              welcome page after sign-in
  SelectFilesScreen.jsx        pair two files to create a queue (optionally narrowed to chosen
                               industries and provinces), or resume work in progress
src/components/                reusable pieces: ScrollArea, ReasonPicker, ProfileMenu, Avatar,
                               Kbd (key hints), BatchCard, ChangeCard, RuleChecks, CanadaWordmark,
                               MultiPick (dropdown of checkboxes for industries or provinces),
                               settings/SettingsPage.jsx and settings/controls.jsx
src/data/                      synthetic data (section 8)
src/server/
  store.js                     SQLite schema, seed and shared workspace storage
  middleware.js                local Vite API for the workspace and demo profiles
  data/umdat.sqlite            shared synthetic database
src/i18n/
  strings.js                   main workspace text (en and fr)
  selectStrings.js             Select files text
  entryStrings.js              sign-in and welcome text
  settingsStrings.js           Settings page text
src/utils/
  format.js                    numbers, money, percentages in EN/FR; fill() for %1 placeholders
  dates.js                     scenario calendar and date/time formatting
  cells.js                     Industry × Geography cell keys, how a unit moves a cell, and the
                               two-digit sector of an industry
  display.js                   formatting flag and record values for display
  recordMath.js                record arithmetic (splitting totals, derived values)
src/styles/
  base.css                     page basics
  app.css                      all component styles, light and dark themes
public/.nojekyll               tells GitHub Pages to serve files as they are
```

## 5. Where to make each kind of change

| You want to… | Change this |
|---|---|
| Change a label, message or any on-screen text | `src/i18n/*.js`, both `en` and `fr`. A few labels sit directly in components: search for the English text. |
| Change the synthetic data (flags, companies, values, audit entries) | `src/data/*.js` |
| Change the layout or markup of a step | `src/app/views/<Step>View.jsx` |
| Change what values a step shows | the matching `vm*` method in `src/app/controller/viewModel*.js` |
| Change what a button or key does | `src/app/controller/navigation.js`, `actions.js` or `keyboard.js` |
| Change colours, spacing or fonts | `src/styles/app.css`, using the existing variables |
| Change sign-in, welcome or Select files | `src/screens/` |
| Change Settings or the profile menu | `src/components/settings/` and `src/components/ProfileMenu.jsx` |
| Add a new reason code | `REASONS` in `src/data/reference.js` (code plus `en` and `fr`) |
| Change the freeze dates (cut-in, release) | `src/utils/dates.js` |
| Change the industries or provinces the queue can be narrowed to | `SECTORS`, `PROVINCE_ORDER`, `INDUSTRIES` and `PROVINCES` in `src/data/reference.js` |

To find where something on screen comes from, search the code for its English text. That leads you to a key in `src/i18n/`; then search for that key (for example `t.freezeDay`) to find where it is used.

## 6. The screens, in order

1. **Sign in** (`screens/LoginPage.jsx`): the demo credentials are pre-filled (`a.analyst@statcan.gc.ca` / `1234`). Any other values show an error.
2. **Welcome** (`screens/WelcomePage.jsx`): shows today's date and a button to continue to file selection.
3. **Select files** (`screens/SelectFilesScreen.jsx`): pick a program and period, then a first file (bronze, silver or gold) and a second file to compare it with. The app checks that the pair can be matched (for example on enterprise ID). Once both files are picked, optional Industries and Provinces dropdowns can narrow the new queue; both start on All, so by default the queue shows every flag. Nothing is assigned to the analyst. Create queue opens the validation queue. Work already in progress can be resumed, exited or deleted here. When leaving an in-progress activity to resume another dataset or create a new queue, a confirmation says that changes will be saved.
4. **Queue** (`views/QueueView.jsx`): validation flags sorted by priority (High, Medium, Low), plus the unit head's question Q-07. A "Show flags for" strip above the list has the same Industries and Provinces dropdowns, so the analyst can narrow or widen the queue at any time, and a Clear link when anything is picked. Each dropdown lists every choice with its code and how many flags it holds; picking none means all. A flag shows when its two-digit sector and its province both match (or that dropdown is on All). The choice narrows the flagged list, its open count and the Filter menu counts, and unselects flags that drop out; Full merged data, Jump to record and Q-07 always cover everything. If no flag matches, the list says "No flags in the selected industries and provinces" with a Show all link. Analysts can filter, select several flags as a batch, hide resolved flags from the flagged list for the current session, show hidden resolved flags again, view merged data, or see "no flags" views. The Hide action appears only on resolved flags. The Show hidden resolved flags control is enabled after at least one resolved flag is hidden. Each priority label (High, Medium, Low) is an underlined link: clicking it scrolls the "Why records are prioritized" guide into view and highlights it with a pulsing blue border and the matching row in its priority colour for about three seconds. The flag list fills the window height but always keeps room for about four rows; on narrow windows the side panels move below it.
5. **Find** (`views/FindRecordView.jsx`, `views/FindCellView.jsx`): the record view shows a unit's record, its history, what explains the variation, and a "Changes to this record" card with the value before the edit and after it (blank until a fix is picked). The cell view starts from an Industry × Geography cell (the Q-07 path) and shows which unit drives the change.
6. **Edit** (`views/EditView.jsx`): a "You are changing" strip, the suggested fixes, a manual value, the reason code (press R), a note (press N) and, where needed, complete-record editing so that every component behind a total is fixed together.
7. **Impact** (`views/ImpactView.jsx`): what the change does to the cell and every parent cell.
8. **Resolve** (`views/ResolveView.jsx`): review, link the change to Q-07 if relevant, and commit. Committing writes an audit entry and shows a "resolved" confirmation with a Back to queue button (Enter). "Reviewed, no change" is a variant for flags that need no correction.

The header shows the brand, freeze day, clock, language and theme switches, and profile menu. It has no storage status label.

On Find, Edit and Impact the main button (Choose a fix, Preview impact, Continue) sits at the bottom right of the page, under a divider line, like Create queue on Select files and Open on the Queue. On the other steps it stays at the right end of the toolbar. Enter works the same either way.

Also available from anywhere: the **audit trail** drawer (A), **Jump to record** (Ctrl K or ⌘ K), **keyboard help** (?), **Settings** (profile menu), **Start over** (Ctrl Q), English/French and light/dark.

## 7. Keyboard shortcuts

These are listed in the in-app help overlay (`vmHelp`) and handled in `src/app/controller/keyboard.js`. Keep those two, the footer hints (`footKeys`) and this table in sync. In the queue, Home and End jump to the first and last item, ← → move between the flags and the question, and Space selects a flag.

| Keys | Action |
|---|---|
| 1 – 6 | Go to a step |
| ↑ ↓ (or J K) | Move up or down |
| Enter | Open, or go to the next step |
| Esc | Back one step |
| C | Close the record without saving its draft |
| Ctrl Q | Start over (returns to file selection when using SQLite; saved shared work remains) |
| L | Link an edit to the question |
| F | Filter the flags |
| Ctrl K / ⌘ K | Jump to (search) a record |
| R | Change the reason code (Edit) |
| N | Write a note (Edit) |
| A | Audit trail |
| Shift L | English / French |
| Shift D | Light / dark |
| ? | Keyboard help |

## 8. Data and scenario

- **Scenario:** Freeze Day 3 of 5 for August preliminary estimates. Dates are calculated from the browser's current date (`calendar` in `src/utils/dates.js`), so the demo always looks current. Cut-in and release times are defined in the same file.
- **Flags** (`src/data/flags.js`): FL-01 to FL-13, each with a priority, a type (BPS vs PD7 mismatch, dollars vs thousands, missing movement, imputed value, filing-frequency change, hours outlier), suggested fixes (`opts`) and a micro record (`src/data/records.js`). Each flag names the check that raised it (`check`, shown as "Raised … by the …"): FL-01, FL-07 and FL-11 come from the BPS–PD7 employee count check (counts more than 10% apart), and FL-13 from the payroll ratio check. After the list is defined, code in the same file adds the manual-entry option, attaches records, sorts by priority and builds lookups.
- **Q-07** (`src/data/question.js`): a question from Diane Tremblay, the fictional unit head, about a 3.1% employment jump in NAICS 2361 · Ontario. `src/data/cellUnits.js` lists the units in that cell.
- **Cells** (`src/data/cells.js`): published estimates keyed like `EMP|2361|ON` (variable | NAICS | province).
- **Reason codes** (`src/data/reference.js`): DUPL, UNIT, IMPUT, CONF, PAYFQ, ACCEPT, OTHER.
- **Industries and provinces** (`src/data/reference.js`): the queue dropdowns list all 20 two-digit NAICS sectors (`SECTORS`, names in `INDUSTRIES`) and all 13 provinces and territories (`PROVINCE_ORDER`, east to west, names in `PROVINCES`). The flags only fall in six sectors (23, 31-33, 48-49, 56, 62, 72) and five provinces (ON, QC, BC, AB, NS).
- **Programs and files** (`src/data/programs.js`): BPS (the team edits it) and PD7 and LFS (view only), three reference periods, and bronze (as received), silver (in progress) and gold (validated) files.
- **Audit trail** (`src/data/audit.js`): initial entries seed SQLite. New commits append entries to the database when using the local server.
- **Shared workspace** (`src/server/data/umdat.sqlite`): stores the synthetic file and queue catalog, flags, records, cells, reasons, demo profiles, saved fixes, drafts and audit entries. The local server shares one workspace across connected browsers. The profile selector assigns a demo name to new entries without changing sign-in. Static builds use the original in-memory data.

Terms used in the code: `cur` is the current value, `opts` the fix options, `rec` a micro record (`h`, `s`, `o` = hourly, salaried and other employees; `pay` = payroll; `hrs` = hours), `ly` last year, `pawe` PD7 average monthly earnings, `v` the variable (`EMP`, `AWE`, `HRS`), `pri` the priority, `act` the item currently open.

## 9. Product decisions to respect

- **No generative AI in v1.** The command bar is deterministic search. AI ideas are documented as future enhancements, gated on data residency and trust.
- **Freeze rules.** Microdata is frozen during the freeze, so edits are staged and applied at cut-in, not written immediately.
- **Governance cues stay visible:** need-to-know access (CARS), Canadian data residency on a closed network, the Protected B marking and an append-only audit trail.
- **Some ideas are "spec only".** Statistics Canada asked the team to describe some features (for example suggested edits or automatic flags) without building them. Don't build a feature if its Trello card says spec only.
- **Canada.ca look:** Lato headings, Noto Sans body text, Noto Sans Mono for numbers and IDs, the dark blue header (`--hd: #26374a`), Canada.ca link and status colours, and the Canada wordmark at the bottom right.
- **French is machine-drafted.** Official tools need certified translation. That's fine for the prototype, but never leave a string English-only.

## 10. Design system

The main CSS variables are defined on `.app` in `src/styles/app.css`. Dark-theme values are on `.app.dark`.

| Variable | Use |
|---|---|
| `--bg`, `--card`, `--card2` | page and card backgrounds |
| `--tx`, `--mute`, `--faint` | text, secondary text, hints |
| `--line`, `--line2` | borders |
| `--hd` | header and primary buttons (Canada.ca dark blue) |
| `--acc`, `--accBg` | links and accents |
| `--cta`, `--ctaH` | main button and its hover |
| `--hi`/`--hiBg`, `--md`/`--mdBg`, `--lo`/`--loBg` | High, Medium, Low priority |
| `--okc`, `--danger`, `--red` | success, danger, Canada.ca red |
| `--sans`, `--head`, `--mono` | Noto Sans, Lato, Noto Sans Mono |
| `--chrome` | height taken by the header, step bar, toolbar, footer and main padding (used to size the queue list on narrow windows) |

Text size follows the `--ts` scale (Settings: medium, large, extra large). The layout is a CSS grid: header, step bar, toolbar, main area and footer. The "Fit the screen" block near the end of `app.css` holds the rules that adapt the layout to narrow, short or zoomed-in windows (`--chrome` is the combined height of the header, step bar, toolbar, footer and the main area's padding). Add new size rules there.

## 11. Smoke test (about two minutes)

Do the steps your change affects, locally (`npm run dev`) or on the pull request's preview link. Do all of them when you change the workflow, navigation or shared state:

1. Sign in, then continue to Select files.
2. Pick a first file and a second file, wait for the match message, and click Create queue. The queue shows all 13 open flags. In "Show flags for", pick Industries 23 and Provinces ON: 3 flags (FL-01, FL-07, FL-11). Click Clear to see all 13 again.
3. Open FL-01 and go through Find, Edit, Impact and Resolve with Enter, then commit. You should see "FL-01 resolved"; press Enter to go back to the queue, where FL-01 is resolved. Confirm Show hidden resolved flags is disabled, hide FL-01, then use the enabled control to show it again. Check that open flags do not show a Hide action.
4. Return to Select files while the queue is in progress. Try resuming another in-progress dataset and confirm the switch warning appears; cancel it. Select a matching pair and click Create queue; confirm the same warning appears. Continue and confirm the in-memory changes remain available in the current session.
5. Press A: the new audit entry is at the top.
6. Press Shift L (French) and Shift D (dark) and check the screen you changed in both.
7. Zoom the browser to 150% (Ctrl + or ⌘ +), or make the window narrow and short, and check the screen you changed still fits without scrolling sideways. Reset the zoom afterwards.
8. Check the browser console for errors.
9. With the local server running, open a second browser window. Select a demo profile, commit a fix, and check that the other window shows the saved fix and audit entry after returning to the queue or refreshing. Reload the page and confirm the work remains.

## 12. Keeping the documentation accurate

This file describes the prototype as it is right now. Any pull request that changes something described here also updates the description, so the documentation never falls behind the code.

| If your change… | Update |
|---|---|
| adds, removes, renames or moves a source file | the file map (section 4) and the comment at the top of the file |
| changes what a file is responsible for | the comment at the top of that file, the file map, and section 5 if the answer to "where do I change this?" moved |
| adds or changes a screen, step, panel or overlay | section 6, and section 11 if the smoke test no longer works as written |
| adds or changes a keyboard shortcut | section 7, the help overlay (`vmHelp`) and the footer hints (`footKeys`) |
| changes the synthetic data in a way people will notice (flags, reason codes, programs, scenario dates) | section 8 |
| adds a CSS variable or changes what one is for | section 10 |
| adds a library or outside resource (only with Birat's approval) | section 3, with the reason in section 9 |
| introduces a new term | section 14 |
| changes how to install, run or build | section 3 and `README.md` |
| changes how the team works (branches, previews, reviews) | section 13, `CONTRIBUTING.md` and the pull request template (Birat decides) |
| makes or reverses a product decision | section 9 (Birat decides) |

How to update:

- Edit only the lines your change affects. Don't rewrite or reorganise sections, so updates from different pull requests don't clash.
- Describe the prototype as it now is. Don't add dates, "changed by" notes or a change log here. The history is the list of merged pull requests and their Trello cards.
- Keep the same plain style: short sentences, file paths in backticks.
- If nothing in the documentation needs to change (for example a wording tweak or a colour fix), that's fine. Say so in the pull request checklist.
- If you notice something here that was already wrong and your change didn't cause it, list it in the pull request description instead of fixing it.

The documentation files are `context.md`, `README.md`, `CONTRIBUTING.md`, the four AI instruction files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, which stay identical), `.github/pull_request_template.md`, and the comment at the top of each source file.

## 13. How changes get made (team workflow)

1. Requests live on the team's Trello board. The team moves the card to In Progress after it is decided.
2. Whoever takes the card creates a branch from an up-to-date `main`, named after the change, for example `select-files-wording`.
3. Make the change with your AI tool, following this file. Keep it to that one card.
4. Update `context.md` and any other documentation the change affects (section 12), on the same branch.
5. Open a pull request using the template and link the Trello card. GitHub builds a preview and posts its link on the pull request.
6. The requester checks the preview. Birat reviews the change and the documentation update, then merges. Merging to `main` updates the live site in a few minutes.
7. If GitHub says your branch is out of date or has conflicts, update it from `main` before asking for review. Your AI tool can help.

Only Birat can merge to `main`. Conflicting requests go to Birat to decide.

## 14. Glossary

- **SEPH:** Survey of Employment, Payrolls and Hours.
- **BPS:** Business Payrolls Survey, the survey part of SEPH.
- **PD7:** payroll deduction remittances from the Canada Revenue Agency (administrative data).
- **NAICS:** North American Industry Classification System (for example 2361 = residential building construction).
- **Sector:** the two-digit NAICS level the queue can be narrowed to (for example 23 = construction; 31-33, 44-45 and 48-49 span several codes). `sectorOf()` in `src/utils/cells.js`.
- **Queue filter:** the industries (sectors) and provinces the queue is narrowed to (`state.queueFilter`, `{ sectors, provs }`); an empty list means all. It is a choice, not an assignment.
- **NSA / SA:** not seasonally adjusted / seasonally adjusted.
- **Freeze:** the five days before release when microdata is locked and only staged edits are allowed.
- **Cut-in:** when staged edits are applied.
- **Flag:** a record that a validation rule says needs review.
- **Imputation:** a value the system filled in or replaced automatically.
- **PvR:** preliminary versus revised estimates.
- **Payroll ratio:** BPS average weekly earnings ÷ PD7 average monthly earnings (PD7 monthly payroll × 1,000 ÷ PD7 employees). It normally sits near 0.23; the edit rule expects 0.18 to 0.28. Calculated in `derivedValues()` in `src/utils/recordMath.js`.
- **CARS:** Statistics Canada's access-control system.
- **Protected B:** a Government of Canada security level for sensitive information.
