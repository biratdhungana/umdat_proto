# UMDAT prototype

A clickable, keyboard-first prototype of UMDAT (Unified Metadata-Driven Analytical Tool) for the Statistics Canada SEPH validation team. Built by Team COBOL for the Queen's Master of Digital Product Management capstone. All data is synthetic.

**Live site:** https://biratdhungana.github.io/umdat_proto/

## For the team

- **Want a change?** Add a card to the To Review list on the UMDAT Product Backlog board in Trello. Please only work on cards that have been deiced in the sprint. 
- **Making a change yourself?** Follow [CONTRIBUTING.md](CONTRIBUTING.md). You don't need to know how to code. Your AI tool does the editing, and every pull request gets its own preview link.
- **Using an AI tool?** Point it at [context.md](context.md). Most coding tools find it automatically through `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` or `.github/copilot-instructions.md`.

## How it works

The source code is in `src/` (React and plain CSS). GitHub Actions builds it into a single `index.html`:

- every pull request gets a preview at `https://biratdhungana.github.io/umdat_proto/pr-preview/pr-<number>/`
- every merge into `main` updates the live site within a few minutes

Only Birat can approve changes into `main`.

## Run it on your computer (optional)

You need Node.js 22.13 or newer for the local SQLite workspace and build tools.

```
npm install
npm run dev      # opens a local preview at http://localhost:5173
npm run build    # writes the single-file site to dist/index.html
npm run preview  # serves the build locally with SQLite
```

The local server uses `src/server/data/umdat.sqlite` for shared synthetic datasets, flags, records, reasons, demo profiles, saved fixes and audit entries. Browsers connected to the same server share one workspace. Use the profile menu to select or add a demo profile. The static GitHub Pages site runs in memory and cannot share or save changes between visits.

The database is included in the repository as a starting dataset. Local edits change that file. If two browsers edit the workspace at once, the later save may be refused to prevent overwriting the earlier one. The app then offers to reload the shared workspace, which discards the unsaved local changes.

## Background

Until December 2026 the repository held only a compiled `index.html`, which AI tools could not edit reliably. The prototype was rebuilt from that file as readable source code, then compared with the original in a headless browser: about 3,000 scripted and random interactions in English and French, light and dark, with no differences. The original compiled file is still in the git history (commit `623fdcf`).
