# Making a change to the prototype

This guide is for everyone on the team, including people who don't code. Your AI tool writes the code. Your job is to describe the change clearly, check the result and open a pull request.

## The short version

1. Take a Trello card that you are working on and move it to  **In Progress**.
2. Create a branch for that card.
3. Ask your AI tool to make the change and update `context.md` to match, using the prompt below.
4. Open a pull request. GitHub posts a preview link on it.
5. Check the preview. Birat reviews and merges, and the live site updates.

One card = one branch = one pull request. Small changes are easier to check and rarely clash with someone else's.

## One-time setup

1. Create a free GitHub account and send Birat your username. Accept the invitation email to join the repository.
2. Choose how you'll work.

**Option A: an AI coding tool that works inside the project.** Tools such as Claude Code, Cursor, GitHub Copilot in VS Code or OpenAI Codex can open the repository, load its rules automatically (from `CLAUDE.md`, `AGENTS.md` or a similar file), and create branches, commits and pull requests for you. You'll also need:
- [GitHub Desktop](https://desktop.github.com/) to download ("clone") the repository, unless your tool does that itself.
- Node.js 20.19 or newer, only if you want to preview changes on your own computer with `npm run dev`. The preview link on your pull request works without it.

**Option B: browser only, with a chat AI.** Use any chat tool (Claude, ChatGPT, Gemini, Copilot). Open the repository on github.com and press the `.` key to open the web editor. Paste `context.md` and the file you're changing into the chat, ask for the change, then paste the AI's updated file back into the web editor. Nothing needs to be installed, but you are copying code by hand, so stick to small changes.

## Step by step

### 1. Start from the latest version
In GitHub Desktop, choose **Fetch origin**, then **Pull**. Teammates' changes land in `main` all the time, and starting from an old copy is the most common cause of conflicts.

### 2. Create a branch
Name it after the change, for example `select-files-wording`. In GitHub Desktop: **Branch → New branch**. In the web editor: click the branch name at the bottom left and choose **Create a new branch**.

### 3. Ask your AI tool
Copy this prompt and fill in the blanks:

```
You are editing the UMDAT prototype. Before changing anything, read section 2
of context.md (the rules) and the sections this change touches.

Trello card: ___  (title or link)
Screen / step: ___
What it does now: ___
What it should do instead: ___
Why (feedback or decision behind it): ___

Rules: change only what this card needs. Update English and French text together.
Keep keyboard shortcuts working. Don't add libraries, outside scripts or links.
Don't reformat or rename code you weren't asked to change.

After the change, follow section 12 of context.md: update context.md and any other
documentation your change made out of date (file map, screens, shortcuts, data,
smoke test, the comment at the top of a changed file). Edit only the lines that
need it, and don't add dates or change-log notes.

When you're done, list every file you changed, including documentation, and tell
me how to see the change on screen. If no documentation needed updating, say so.
```

If the AI's answer touches many files or looks much bigger than the card, ask it to explain why before you accept it.

If you're using a chat AI (Option B), paste the updated parts of `context.md` back into the web editor as well as the code.

### 4. Check it
- With Node.js: run `npm run dev` and open http://localhost:5173.
- Without it: open the pull request (step 5) and wait for the preview link.

Walk through the steps of the smoke test in `context.md` (section 11) that your change affects, plus the screen you changed in French (Shift L) and dark mode (Shift D).

Then read the parts of `context.md` that cover the area you changed (for example the screens list or the shortcuts table) and check that they describe the new behaviour.

### 5. Open a pull request
Commit with a short message that says what changed ("Rename 'programs' to 'files' on Select files"), push the branch, and open a pull request. Fill in the template and paste the Trello card link.

Within about two minutes a comment with your **preview link** appears on the pull request. Share it on the Trello card so the requester can check it.

### 6. Review and merge
Birat reviews every pull request. If he asks for changes, make them on the same branch and push again. The preview updates automatically. Once he approves and merges, the live site updates within a few minutes. Move the card to Done.

## If something goes wrong

- **"This branch is out of date with the base branch":** click **Update branch** on the pull request, or ask your AI tool to update the branch from `main`.
- **Merge conflicts:** someone else changed the same lines. Ask your AI tool to resolve them using the latest `main`, or ask Birat. Never resolve a conflict by deleting the other person's work.
- **The build or a check failed (red ✕ on the pull request):** open **Details**, copy the error into your AI tool and ask it to fix the problem.
- **No preview comment:** check the **Checks** tab. The preview is only built after the build succeeds.

## Please don't

- edit `dist/` or paste in a compiled `index.html`
- leave `context.md` describing the old behaviour after you've changed it
- put several cards in one pull request
- merge your own pull request (only Birat merges)
- add real data, real company names, or names or details of interview or test participants. The repository is public.
- add libraries, fonts, outside scripts or tracking
