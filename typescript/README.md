# To Do App

A client-side task manager built with TypeScript that persists tasks to the browser's localStorage.

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Language | TypeScript 5 (strict mode) | Catches null/undefined access at compile time via `strict: true` and `noUncheckedIndexedAccess`; enforces explicit import-vs-type distinctions via `verbatimModuleSyntax`; prevents accidental `undefined` assignment to optional properties via `exactOptionalPropertyTypes`. Eliminates an entire class of runtime bugs without adding runtime overhead. |
| Persistence | Web Storage API (localStorage) | Zero infrastructure, synchronous API, and ~5 MB of key-value storage per origin is sufficient for a single-user todo list. Avoids the complexity of IndexedDB's async cursor API or a full backend database for what is fundamentally a client-only, single-session app. |
| Rendering | Vanilla DOM API (insertAdjacentHTML, querySelector) | No virtual DOM overhead for a view that re-renders < 100 elements. The `innerHTML` wipe-and-rebuild pattern is simple, predictable, and debuggable. A framework like React 19 would add ~40 KB gzipped without providing any tangible benefit at this scale. |
| Module System | ES2015 native modules | The browser loads modules directly via `<script type="module">` -- no bundler, no code-splitting config, no build pipeline beyond `tsc`. Every import (`./tasks.js`, `./interfaces.js`) is a real HTTP request that the browser can cache independently. |
| CSS | Vanilla CSS (no preprocessor) | The stylesheet is 63 lines. A preprocessor like Sass or a CSS-in-JS library would add tooling complexity and dependency weight with zero architectural benefit. |

## Features

### Task Lifecycle

- **Create tasks** -- Users type into an `<input>` and click "Add task." A `TaskObjects` object (`{ taskName: string, done: boolean }`) is pushed into an in-memory array and serialized to `localStorage["task"]`.
- **Delete tasks** -- Each task row renders a "Delete" button with a `data-id` attribute matching the array index. Clicking the button splices the corresponding element from the array and persists the mutation.
- **Toggle completion** -- A single "Done" / "Undone" button flips `task.done` between `true` and `false`. The `.done` CSS class applies `text-decoration: line-through` to completed tasks.

### Persistence

- **localStorage read on init** -- On page load, `controller.ts` calls `JSON.parse(localStorage.getItem("task") || "[]")` to hydrate the in-memory array. The `save()` helper re-reads localStorage to re-sync the reference.
- **Write-through on every mutation** -- Every create, delete, check, and uncheck operation writes the full array back to localStorage via `setItem`, trading write amplification for implementation simplicity.

### UI and Layout

- **Scrollable task list** -- The `.task-list` container is capped at 55 rem with `overflow-y: scroll`, preventing the page from growing beyond the viewport.
- **Responsive input area** -- The input and "Add task" button sit in a flex row, with the input growing to fill available space.

## Architecture

```
todo-app/
├── index.html              # Shell: task input, add button, task container, footer
├── tsconfig.json           # TypeScript strict config, ES2015 modules, src/public split
├── src/
│   ├── interfaces.ts       # TaskObjects type definition
│   ├── tasks.ts            # Empty fallback array (legacy artifact)
│   ├── view.ts             # Tasks class: renders task rows to the DOM
│   └── controller.ts       # Entry point: event binding, localStorage sync, orchestration
└── public/
    ├── controller.js       # Compiled output
    ├── controller.js.map
    ├── controller.d.ts
    ├── view.js
    ├── view.js.map
    ├── view.d.ts
    ├── tasks.js
    ├── tasks.js.map
    ├── tasks.d.ts
    ├── interfaces.js
    ├── interfaces.js.map
    ├── interfaces.d.ts
    └── style.css
```

### Key Design Decisions

**1. Vanilla TypeScript over a frontend framework.** A todo list is the canonical "hello world" of frontend frameworks, but adopting React 19 or Vue 3 would have introduced a bundler, a virtual DOM, and a component lifecycle model where a plain `insertAdjacentHTML` call suffices. The tradeoff is that the developer must manually manage DOM reconciliation (the `innerHTML = ""` / rebuild pattern in `renderAllTasks`) and event listener lifecycle (re-attaching listeners after every render). This is acceptable for a sub-100-element view but would become a maintenance burden as the UI grows.

**2. localStorage over a backend or IndexedDB.** localStorage was chosen because the app has no multi-user or cross-device requirements. The tradeoff is that the entire task array is serialized and deserialized as one JSON blob on every mutation -- a write amplification pattern. IndexedDB would offer object-level granularity and larger storage limits, but it requires an async API and a schema versioning strategy. localStorage's synchronous API keeps the controller logic linear and testable.

**3. Array index as a DOM identifier over a UUID.** Each task button carries `data-id={i}` where `i` is the array index. This is the simplest possible binding mechanism: no `crypto.randomUUID()` calls, no collision checks, no ID generation. The tradeoff is that `splice` shifts all subsequent indices, which means stale listeners (attached before the splice) would target the wrong item. The code works around this by re-rendering the full list and re-attaching all listeners after every mutation, which effectively resets the index-to-element mapping. A UUID approach would tolerate partial re-renders but would require generating and storing a unique key per task.

**4. Re-attached event listeners over event delegation.** Every call to `renderAllTasks` is followed by calls to `deleteTask`, `checkTasks`, and `unCheckTasks`, each of which runs `querySelectorAll` and attaches fresh `addEventListener` calls. Event delegation (a single listener on `.task-list` that reads `event.target.dataset.id`) would attach once and never need re-attaching, reducing DOM queries and listener registrations. The explicit per-button approach was chosen because it makes the event flow visible at a glance: a reader can see exactly which handler runs for which class name. The performance cost is negligible given the task count.

## Getting Started

### Prerequisites

- **TypeScript 5.x** installed globally (`npm install -g typescript`), or use `npx tsc`.
- A modern browser (Chrome, Firefox, Edge, or Safari).

### Install and Run

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/todo-app-typescript.git
cd todo-app-typescript

# 2. Compile TypeScript to JavaScript
tsc

# 3. Open index.html in your browser
#    (or serve with any static file server)
npx serve .
```

The compiled JavaScript in `public/` is checked into the repository, so the app can also run without TypeScript installed by opening `index.html` directly in a browser.

### Environment Variables

None. The app is fully client-side and requires no server configuration.

### Database Schema

The app stores a single key in localStorage:

| Key | Value | Description |
|---|---|---|
| `task` | JSON string | Serialized array of `TaskObjects`: `[{"taskName": string, "done": boolean}]` |

No SQL schema applies -- the persistence layer is entirely client-side key-value storage.

## What I Learned

- **DOM reconciliation without a virtual DOM** -- manually synchronizing an in-memory array of state objects with the browser's DOM tree by clearing and rebuilding the container on every mutation, and reasoning about when this pattern is appropriate versus incremental updates.
- **localStorage as a synchronous persistence layer** -- serializing and deserializing structured data with `JSON.parse`/`JSON.stringify`, managing the boundary between the in-memory working copy and the persisted snapshot, and understanding the 5 MB origin limit and blocking-IO characteristics.
- **Event listener lifecycle in a render-on-write architecture** -- the pattern of re-attaching DOM event listeners after every render pass, and identifying the stale-reference problem that occurs when old closures capture a `data-id` that refers to a shifted array index.
- **Index-based data binding and its fragility** -- using array indices as DOM `data-*` identifiers, and observing that splice-based deletion invalidates all subsequent indices, which forces a full re-render to restore correctness.
- **TypeScript strict configuration tradeoffs** -- enabling `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `verbatimModuleSyntax` to enforce type safety, and understanding that each flag prevents a real class of bugs (bounds violations, accidental undefined propagation, and type-vs-value import ambiguity respectively).
- **Native ES module architecture without a bundler** -- structuring a TypeScript project so that compiled `.js` files are loaded directly by the browser via `<script type="module">`, and using `.js` extensions in import paths (required by `verbatimModuleSyntax` and browser resolution rules).

## Roadmap

- [ ] **Edit task name** -- Inline editing on double-click or an "Edit" button, updating the task text in localStorage.
- [ ] **Filter controls** -- "All," "Active," and "Completed" filters to toggle which tasks are displayed, implemented as a view-layer filter over the existing array.
- [ ] **Due dates** -- An optional `dueDate: string` field on `TaskObjects`, rendered in the task row and used for visual urgency cues.
- [ ] **Drag-and-drop reordering** -- Using the Drag and Drop API to reorder tasks, persisted by re-inserting array elements and writing the new order to localStorage.
- [ ] **Search** -- A text filter that narrows the visible task list as the user types, using `Array.filter` and the existing render path.
- [ ] **Dark mode** -- A CSS custom property toggle persisted in a separate localStorage key, switching between light and dark color palettes.
- [ ] **Bulk actions** -- Select-all, delete-selected, mark-all-done operations on a filtered subset of tasks.
- [ ] **Data export/import** -- Download the task array as a JSON file and re-upload it to restore state across browsers or devices.
