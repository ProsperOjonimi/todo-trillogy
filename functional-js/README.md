# Taskify — A client-side to-do list with localStorage persistence

A zero-dependency single-page to-do application that persists tasks in the browser across sessions. Built to demonstrate vanilla DOM manipulation patterns, event delegation, and client-side storage strategies without a framework.

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Rendering | Vanilla JavaScript (ES6+) | Avoided a framework like React or Vue because the UI surface is small and predictable. A framework would introduce a build step, bundle overhead, and abstraction complexity for what amounts to a single-view CRUD interface. Vanilla `insertAdjacentHTML` with full re-render keeps the mental model flat and the bundle size under 3 KB. |
| Styling | CSS Custom Properties (native) | Chosen over Sass/Less or Tailwind because the design surface is limited to a dark theme with ~10 color tokens. CSS custom properties provide dynamic theming at runtime with zero tooling. Tailwind would have added a build pipeline and class-string bloat for a single-page app. |
| Storage | Web Storage API (`localStorage`) | Chosen over IndexedDB or a remote API because the data model is a flat array of `{taskText, done}` objects with no relational queries, indexing, or cross-device sync needs. `localStorage` provides synchronous reads with a 5 MB limit that far exceeds this use case. IndexedDB would have introduced async boilerplate and a steeper API for no benefit. |
| Font | Google Fonts (Rubik) | Loaded from CDN via `preconnect` hints to reduce latency. Variable-weight axis (300--900) provides typographic range without multiple font file downloads. Self-hosting was unnecessary for a client-only app with no offline-first requirement. |
| Deployment | Static file serve | No build step, no server logic. The app is three files (HTML, CSS, JS) that can be served from any static host (Netlify, Vercel, GitHub Pages) or opened directly from disk. |

## Features

### Task Management

- **Add tasks** via text input and a submit button. Empty input is rejected with an alert guard. On submit, the task object `{taskText, done: false}` is pushed to the in-memory array, serialized to `localStorage`, and the list re-renders via a full DOM rebuild.
- **Toggle completion** with a "Done" / "Undone" button that flips the `done` boolean. Completed tasks receive a `tasks-cancel` CSS class that applies a strikethrough, muted color, and dimmed background, visually distinguishing them without removing them from the list.
- **Remove tasks** by splicing the task from the array by its array index, persisted through `data-index` attributes on each button. The index is captured at render time and resolved at click time through event delegation.

### Data Persistence

- **Session-bridging storage** using `localStorage` with a `"tasks"` key. On page load, `renderTasks()` deserializes the stored array and rebuilds the DOM. If no data exists, an empty array is used as the default.
- **Scroll overflow handling** — when the task count exceeds 9 items, `overflow-y: scroll` is applied to the container, keeping the UI within a fixed viewport height.

### Responsive Design

- **Mobile-first layout** using a single media query at 375 px that scales the root font size down to 50% (5 px base). The fixed-width container (365 px input area, 350 px tasks) is designed for mobile portrait widths.
- **Flexbox-based alignment** across all breakpoints with no float or grid dependencies.

### Accessibility

- Semantic HTML structure with `<header>`, `<footer>`, and a single `<script>` defer pattern.
- The Rubik font includes `300..900` weight axis ensuring readable contrast against the dark background at all weights.

## Architecture

```
to-do-list-app/
  index.html          # Entry point, contains hardcoded placeholder tasks
  style.css           # All styles via CSS custom properties
  app.js              # Application logic (two versions: legacy commented, active)
  README.md
  icons8-microsoft-todo-2019-48.png
```

### Key Design Decisions

**1. Event delegation over per-button listeners.** The first iteration (lines 1--168, now commented out) attached individual `addEventListener` calls to each rendered button, keyed to a closure-bound counter variable `a`. This approach broke when tasks were removed because the closure index became stale relative to the array. The final design uses a single `click` listener on `tasksContainer` and resolves the target action and array index from `e.target.dataset.index` and `classList` at event time. This eliminates index drift, reduces memory pressure from orphaned listeners, and makes dynamic list mutations safe by default.

**2. Full DOM re-render instead of targeted DOM patching.** `renderTasks()` clears `tasksContainer.innerHTML` and rebuilds every node from the array. For lists under ~100 items, this pattern is simpler and less error-prone than surgically inserting/removing DOM nodes by index. The tradeoff is a brief flash on re-render and lost internal DOM state (e.g., scroll position), but for a task list this is imperceptible. A virtual-DOM library (or React) would be warranted if the list regularly exceeded hundreds of items with rich internal state.

**3. Array index as identifier instead of a UUID.** Each task uses its position in the array (`data-index`) as its identity rather than a generated UUID. This is the simplest possible approach and works correctly because all mutations (toggle, remove) go through a single re-render cycle that rebuilds indices. The tradeoff is that external references to a task (e.g., URL fragments, drag-and-drop reordering) cannot survive reordering. A UUID would be necessary if the app added task reordering or cross-reference features.

**4. `insertAdjacentHTML` with positional string templates over template literals with DOM API.** Rather than creating elements with `document.createElement` and appending them individually, the app builds an HTML string via template literal and inserts it with `insertAdjacentHTML("afterbegin", ...)`. This is faster for initial render and keeps the rendering logic declarative. The tradeoff is that the inserted nodes cannot be referenced before the next render cycle without querying the DOM again.

## Getting Started

### Prerequisites

- A modern web browser (Chrome 80+, Firefox 75+, Safari 13.1+, Edge 80+)
- No build tools, no package managers, no server runtime required

### Installation

```bash
# Clone the repository
git clone https://github.com/ProsperOjonimi/To-do-list-app.git

# Open directly in browser
open To-do-list-app/index.html

# Or serve with any static file server (e.g., Python)
python -m http.server 8080
```

### Environment Variables

None. The application has zero server-side dependencies.

### Data Storage Schema

All task data is stored in the browser's `localStorage` under a single key.

```json
{
  "tasks": [
    { "taskText": "Learn React Native", "done": false },
    { "taskText": "Completed task", "done": true }
  ]
}
```

**SQL equivalent** (for comparison):

```sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_text TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0, 1)),
  created_at TEXT DEFAULT (datetime('now'))
);
```

Note: The app currently uses a flat array with positional indexing rather than a database. This schema represents what the data model would map to if migrated to a persistent backend.

## What I Learned

- **Event delegation as a solution to stale closure indices** — attaching listeners to a parent container and resolving the target from `event.target.dataset` eliminates index drift bugs that arise when array mutations happen between render cycles.
- **localStorage serialization round-trips with schema validation** — parsing `JSON.parse(localStorage.getItem("tasks"))` with a fallback to an empty array is a one-liner, but requires that the consumer handle malformed data gracefully (corrupted storage, version mismatches).
- **CSS custom properties for runtime theme toggling** — CSS variables scoped to `:root` can be swapped at runtime by reassigning property values via JavaScript, enabling dark/light mode or accent color customization without stylesheet reloads.
- **Full re-render tradeoffs in small-scale DOM apps** — clearing and rebuilding the DOM from state is simpler than diffing mutations, but forces the developer to manually preserve scroll position, focus state, and CSS transition continuity.
- **Static architecture as a deployment strategy** — a three-file application with no build step compresses to under 10 KB gzipped and can be served from any CDN edge node without server-side rendering, hydration, or JS bundle splitting.

## Roadmap

- [ ] Task filtering (All / Active / Completed) using a state-driven tab bar
- [ ] Due-date picker with browser-native `<input type="date">` and overdue highlighting
- [ ] Task categories with a color-coded tag system and filter-by-tag
- [ ] Drag-and-drop reordering with the HTML Drag and Drop API (requires UUID-based identity to replace positional indexing)
- [ ] Dark/light theme toggle using CSS custom property reassignment via `document.documentElement.style.setProperty`
- [ ] Full-text search across task titles with a debounced input filter
- [ ] Export/import tasks as JSON for manual backup or migration
