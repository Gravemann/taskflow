<p align="center">
  <img src="docs/screenshots/hero-banner.jpeg" alt="TaskFlow" width="800">
</p>

# TaskFlow

Trello-style task manager built while working through a Vue.js curriculum from scratch. Started as a flat to-do list, grew into a proper Board → List → Task structure with drag-and-drop, tags, filtering and a full TypeScript migration along the way.

No backend of its own — runs against `json-server` as a mock API, which was enough to build and test real data-fetching, optimistic updates and error handling without needing a server to maintain.

## Screenshots

| Board (EN)                                                         | Add list form                                        |
| ------------------------------------------------------------------ | ---------------------------------------------------- |
| ![Board overview, English](docs/screenshots/board-overview-en.png) | ![Add list form](docs/screenshots/add-list-form.png) |

| Tag picker                                                      | Manage tags                                                  |
| --------------------------------------------------------------- | ------------------------------------------------------------ |
| ![Tag picker in edit form](docs/screenshots/task-edit-tags.png) | ![Manage tags modal](docs/screenshots/manage-tags-modal.png) |

## Stack

- Vue 3 (Composition API, `<script setup>`)
- TypeScript
- Vue Router — lazy-loaded routes, auth guard via route meta
- Pinia (auth only — everything else lives in composables, more on that below)
- TanStack Query for server state
- vee-validate + zod for form validation
- vue-i18n
- vuedraggable for drag-and-drop
- Vitest + Vue Test Utils, a couple of Playwright E2E specs
- Storybook
- ESLint + Prettier + Husky/lint-staged

## What it does

- Boards with Lists and Tasks (Trello-style, not a flat list)
- Drag-and-drop reordering of tasks within and across lists
- Tags: create, assign, color-code, bulk-delete with cascade cleanup
- Filter/search bar
- Inline editing everywhere — no modals for simple text edits
- Auth (login/logout), route guards on protected pages, task detail view, 404 fallback

## Routes

```
/login          — public
/                — board view, auth required
/tasks/:id       — task detail, auth required
/*               — 404
```

All lazy-loaded, auth enforced through `meta.requiresAuth` + a navigation guard.

## Architecture notes

Feature-Sliced Design, with one deliberate deviation: no `widgets` layer. For a project this size it would've meant one widget for one screen, so cross-entity UI just lives in whichever entity makes the most sense as the "owner," and shared logic with no UI goes in that entity's `lib/`.

Pinia is only used for auth. Everything else — tasks, lists, tags — is composables + TanStack Query. Wasn't an attempt to avoid Pinia on principle, just didn't need global mutable state once server state had its own caching layer.

A task's status _is_ which list it's in (`listId` + an `isDoneColumn` flag on the list) — there's no separate status field to keep in sync.

`vue-virtual-scroller` is in the dependencies from a one-off performance experiment (rendering 10k flat items, measuring FPS/memory) — it's not wired into the actual app.

## Known rough edges

Being upfront about what's not finished, mostly because I made conscious calls not to fix them right now:

- Board centering CSS never got fully settled (flex-start vs centered) — cosmetic, not blocking anything
- A couple of demo/dead components (`BaseInputPreview`, `ToggleAllCheckbox`) are still in the tree, not wired into anything
- Column drag-and-drop (reordering whole lists) was descoped — only card drag is implemented
- E2E coverage is minimal — a couple of Playwright specs, not full coverage

## Running it locally

```bash
git clone git@github.com:t-golubev/taskflow.git
cd taskflow
npm install
npm run dev
```

Needs the mock API running too:

```bash
npm run server
```

Copy `.env.example` to `.env` first if it's not already there.

## Tests

```bash
npm run test
```

35 test files, 318 tests, all green as of the last full run.

Storybook:

```bash
npm run storybook
```
