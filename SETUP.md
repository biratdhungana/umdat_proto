# One-time setup (repository owner)

Do these steps in this order. They switch the live site to the automatic build without any downtime.

## 1. Point GitHub Pages at a `gh-pages` branch (before opening the pull request)

1. Create a `gh-pages` branch from the current `main` (**Code → Branches → New branch**, name `gh-pages`, source `main`). It contains today's compiled `index.html`. Do this before opening the setup pull request: the preview workflow creates `gh-pages` itself if it doesn't exist, and that version has no `index.html` at the top level.
2. **Settings → Pages → Build and deployment:** Source **Deploy from a branch**, Branch **gh-pages**, folder **/ (root)**. Save.

The live site doesn't change: `gh-pages` holds the same file that `main` serves today.

## 2. Open and merge the setup pull request

Open a pull request from the `rebuild-readable-source` branch. About two minutes later a preview link appears on it: check that the prototype looks and works as usual. Merging into `main` starts the **Deploy to GitHub Pages** workflow (**Actions** tab). It builds the source and publishes it to `gh-pages`. After about two to three minutes the live site serves the rebuilt prototype, which looks and behaves the same as before.

If a workflow fails with a permissions error: **Settings → Actions → General → Workflow permissions → Read and write permissions**.

## 3. Protect `main`

**Settings → Branches → Add branch ruleset** (or **Add classic branch protection rule**) for `main`:

- Require a pull request before merging
- Require approvals: 1, and require review from Code Owners (`.github/CODEOWNERS` names you)
- Require status checks to pass: **build** (from the Pull request preview workflow). It appears in the list after the first pull request has run.
- Block force pushes

Nothing can then reach `main`, and so the live site, without your approval and a successful build. You can keep the admin bypass for your own quick fixes.

## 4. Add the team

**Settings → Collaborators → Add people:** add each teammate's GitHub username. They can push branches and open pull requests, which get preview links, but every merge needs your approval.

## 5. Trello

Add a pinned card at the top of To Review explaining how to request a change: screen, what it does now, what it should do, why (feedback source), priority and an optional screenshot. When you move a card to In Progress, the person who takes it follows CONTRIBUTING.md.

## Rolling back

- **A bad change:** open the merged pull request and click **Revert**, then merge the revert pull request. The site rebuilds without the change.
- **The whole switch:** revert the setup pull request, then set **Settings → Pages** back to **main / (root)**. `main` then serves the original compiled `index.html` again (also in the history as commit `623fdcf`).
