---
name: verify
description: Check a change to the UMDAT prototype by running it in a browser. Use after changing anything in src/ that affects what a screen shows or does, and before opening a pull request.
---

The goal is evidence that the changed screen works, not a full regression run.

1. Run `bash scripts/check.sh`. It installs dependencies if they are missing.
2. Start `npm run dev` in the background and open http://localhost:5173. In a cloud session, drive it with the preinstalled Playwright (`require('playwright')`, `chromium.launch()`), from a script outside the repository.
3. Do the steps in `context.md` section 11 that your change affects. Sign-in is pre-filled. Do all of them only if you changed the workflow, navigation or shared state.
4. Look at the changed screen in French (Shift L) and dark mode (Shift D), and at 150% zoom if the layout changed.
5. Try one thing that should be refused or do nothing, such as a shortcut on the wrong step.
6. Check the browser console for errors, then stop the server you started.

Report what you did, what you saw and any console errors, with a screenshot of the changed screen. If you couldn't check something, say so.
