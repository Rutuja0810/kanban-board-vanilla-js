# Kanban Board

A responsive, client-side Kanban task management application for organizing work across **To Do**, **In Progress**, and **Done**. Everything runs in the browser—no backend, build step, or account required.

## Overview

This project is a single-page app that helps you create tasks, move them between columns, prioritize work, and keep your board state across sessions using **localStorage**. It is built for simplicity, fast load times, and straightforward deployment (including GitHub Pages).

## Features

- **Three columns** — To Do, In Progress, Done
- **CRUD** — Create, edit, and delete tasks (with delete confirmation)
- **Drag and drop** — Move tasks between columns; status updates automatically
- **Task details** — Title, description, and card background color
- **Priorities** — Low, Medium, High with visible badges
- **Due dates** — Optional dates with overdue indicators (completed tasks are never marked overdue)
- **Labels** — Multiple custom labels per task with color badges
- **Search** — Match title, description, or label names (case-insensitive)
- **Filters** — Priority and due-date filters combinable with search
- **Sorting** — Per-column sort (due date, priority, created date, title, default order)
- **Persistence** — Tasks saved under the `kanban_tasks` key in localStorage
- **Responsive UI** — Usable on mobile, tablet, and desktop viewports
- **Toasts** — In-app notifications for common success and error cases

## Technologies

- **HTML5** — Structure and semantics
- **Tailwind CSS** (CDN) — Layout and styling
- **Vanilla JavaScript** — ES modules, no framework
- **HTML5 Drag and Drop API** — Column moves
- **localStorage** — Client-side persistence

There is no npm, bundler, Node.js runtime requirement for the app itself (Node is only used optionally to run logic tests).

## Architecture

The entry point is `js/main.js`, which initializes modules on `DOMContentLoaded`. State lives in memory and syncs to localStorage on changes. The DOM is rendered from state; search, filters, and sort are view-layer concerns and do not mutate stored tasks.

### Folder structure

```text
├── index.html
├── README.md
├── .gitignore
├── js/
│   ├── main.js
│   └── modules/
│       ├── dates.js          # Local calendar date helpers
│       ├── drag.js           # Drag-and-drop
│       ├── labels.js         # Label normalization and colors
│       ├── modal.js          # Add/Edit task modal
│       ├── notifications.js  # Toast messages
│       ├── priorities.js     # Priority metadata
│       ├── state.js          # In-memory task collection
│       ├── storage.js        # localStorage read/write
│       ├── task.js           # Rendering and task actions
│       ├── toolbar.js        # Search, filters, sort controls
│       └── view.js           # Filter/sort pipeline
├── tests/
│   ├── run-qa.mjs            # Automated logic tests
│   └── README.md
└── assets/
    └── images/               # Reserved for future static assets
```

## Run locally

ES modules do not load reliably via `file://`. Use a simple HTTP server from the project root:

**Python:**

```bash
python -m http.server 8080
```

**Node (npx, no install into the project):**

```bash
npx serve .
```

Then open `http://localhost:8080/index.html` (or the port shown).

On Windows PowerShell:

```powershell
Set-Location "path\to\Kanban Board"
python -m http.server 8080
```

## Data storage

- **Key:** `kanban_tasks`
- **Format:** JSON array of task objects (`id`, `title`, `description`, `color`, `status`, `priority`, `dueDate`, `labels`, `createdAt`, `updatedAt`)
- **Scope:** Per browser, per origin; clearing site data removes tasks
- **Privacy:** Data never leaves your device unless you export it manually from browser tools

If localStorage is unavailable or full, the app continues in memory for the session and shows an error notification when saves fail.

## Browser compatibility

Recommended: recent versions of **Chrome**, **Edge**, or **Firefox**.

Requires:

- ES modules
- localStorage
- HTML5 drag-and-drop
- Network access for the Tailwind CDN on first load

## Limitations

- No user accounts, authentication, or cloud sync
- No multi-device collaboration or real-time updates
- No attachments, comments, or activity history
- No server-side backup; rely on browser storage
- Tailwind styles depend on the CDN unless you change the setup
- Delete confirmation uses the browser’s native confirm dialog

## Future improvements

Possible enhancements (not implemented today):

- Optional JSON import/export of tasks
- Custom columns or workflows
- Keyboard shortcuts and enhanced accessibility polish
- Offline-first styling with a vendored Tailwind build
- Light/dark theme toggle

## Screenshots

<!-- Add screenshots here when available, e.g.:
![Kanban board overview](assets/images/screenshot-board.png)
-->

_Screenshots coming soon._

## Automated tests

Logic tests (dates, storage, labels, priorities, search matching):

```bash
node tests/run-qa.mjs
```

See `tests/README.md` for details. UI and drag-and-drop still need manual browser checks.

## GitHub Pages

This repo is compatible with **Project Pages** when `index.html` is at the repository root and assets use relative paths (as in this project). Expected site URL pattern:

`https://<username>.github.io/kanban-board-vanilla-js/`

Enable Pages: repository **Settings → Pages → Deploy from branch → main → / (root)**.

## License

No license file is included yet. Add one (for example MIT) when you choose terms for redistribution.