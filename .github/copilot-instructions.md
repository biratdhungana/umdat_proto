# Instructions for AI coding tools

UMDAT is a bilingual, keyboard-first concept prototype, built with React and plain CSS.

## Commands

- Check before you finish: `bash scripts/check.sh` (build, formatting, matching English and French text, identical AI files). CI runs the same script.
- Fix formatting: `npm run format`
- Local preview: `npm run dev`, then http://localhost:5173

## Rules

- Edit `src/`, not `dist/` or a compiled `index.html`. Those are generated, so edits there are lost.
- Change only what the request asks for, so pull requests stay small and don't clash. List other problems you notice in the pull request instead of fixing them.
- Update `en` and `fr` text together. The French is machine-drafted, so mention new French text in the pull request.
- A shortcut lives in four places: `keyboard.js`, the help overlay (`vmHelp`), the footer hints (`footKeys`) and the table in `context.md` section 7. Change them together.
- Use synthetic data only: no real Statistics Canada data, companies, people or test participants. The repository is public.
- Ask Birat before adding a library, font, outside script or link. Government networks block many of them.
- Don't add generative AI features, or build a card marked "spec only". Both are deliberate product decisions.
- Reuse the CSS variables and classes in `src/styles/app.css`, so the prototype keeps its Canada.ca look.
- Update the parts of `context.md` that your change makes wrong, in the same pull request (section 12 says which). If nothing needs updating, say so.
- Leave merging to Birat, because a merge to `main` updates the live site.

## How much to test

Run the check once when you finish, then the smoke-test steps in `context.md` section 11 that your change affects. Do the full smoke test only when you change the workflow, navigation or shared state. Don't repeat checks that passed.

## Where to look

[context.md](context.md) is the reference. Open the section you need: where each kind of change goes (5), screens (6), data and code terms (8), product decisions (9), design system (10), glossary (14).
