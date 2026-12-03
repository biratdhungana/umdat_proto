# One-time setup (repository owner)

Do these steps in this order. They switch the live site to the automatic build without any downtime.

## 1. Point GitHub Pages at a `gh-pages` branch (before opening the pull request)

1. Create a `gh-pages` branch from the current `main` (**Code → Branches → New branch**, name `gh-pages`, source `main`). It contains today's compiled `index.html`. Do this before opening the setup pull request: the preview workflow creates `gh-pages` itself if it doesn't exist, and that version has no `index.html` at the top level.
2. **Settings → Pages → Build and deployment:** Source **Deploy from a branch**, Branch **gh-pages**, folder **/ (root)**. Save.

The live site doesn't change: `gh-pages` holds the same file that `main` serves today.

## 2. Open and merge the setup pull request

Open a pull request from the `rebuild-readable-source` branch. About two minutes later a preview link appears on it: check that the prototype looks and works as usual. Merging into `main` starts the **Deploy to GitHub Pages** workflow (**Actions** tab). It builds the source and publishes it to `gh-pages`. After about two to three minutes the live site serves the rebuilt prototype, which looks and behaves the same as before.

If a workflow fails with a permissions error: **Settings → Actions → General → Workflow permissions → Read and write permissions**.

The deploy and the preview both write to `gh-pages`. If they collide, each retries once by itself. If a deploy still fails, open it in the **Actions** tab and click **Re-run jobs**.

## 3. Protect `main`

1. **Settings** (top of the repository) → **Rules → Rulesets** in the left menu → **New ruleset → New branch ruleset**.
2. **Ruleset name:** `Protect main`. **Enforcement status:** Active.
3. **Bypass list → Add bypass → Repository admin**, then set it to **For pull requests only**. This lets you merge your own pull requests, which nobody else can approve, without allowing direct pushes to `main`.
4. **Target branches → Add target → Include default branch.**
5. Under **Branch rules**, tick:
   - **Restrict deletions** and **Block force pushes** (usually ticked already)
   - **Require a pull request before merging**, then set **Required approvals** to 1 and tick **Dismiss stale pull request approvals when new commits are pushed** and **Require review from Code Owners** (`.github/CODEOWNERS` names you)
   - **Require status checks to pass**, then **Add checks**, type `build` and pick **build** (GitHub Actions)
6. Click **Create**.

Nothing can then reach `main`, and so the live site, without your approval and a successful build.

## 4. Add the team

**Settings → Collaborators → Add people:** add each teammate's GitHub username. They can push branches and open pull requests, which get preview links, but every merge needs your approval.

## 5. Trello

Add a pinned card at the top of To Review explaining how to request a change: screen, what it does now, what it should do, why (feedback source), priority and an optional screenshot. When you move a card to In Progress, the person who takes it follows CONTRIBUTING.md.

## Rolling back

- **A bad change:** open the merged pull request and click **Revert**, then merge the revert pull request. The site rebuilds without the change.
- **The whole switch:** revert the setup pull request, then set **Settings → Pages** back to **main / (root)**. `main` then serves the original compiled `index.html` again (also in the history as commit `623fdcf`).
