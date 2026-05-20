# Todo App Variants

Three implementations of the same todo application, each exploring a different programming paradigm and a distinct set of engineering tradeoffs.

| Variant | Paradigm | Language | Key Focus |
|---|---|---|---|
| [functional-js](./functional-js) | Procedural / Event-driven | JavaScript (ES6+) | DOM scripting, event delegation, zero build step |
| [typescript](./typescript) | Module-based / Strict typing | TypeScript 5 | Type safety, compiler pipeline, native ES modules |
| [oop](./oop) | Object-Oriented | JavaScript (ES6+ classes) | Encapsulation, state management, dark/light theming |

---

## The Progression

### 1. functional-js -- "Make it work"

A flat, procedural script with a single event delegation listener on the task container. No build tools, no classes, no type system -- just the browser DOM API and localStorage.

**What it demonstrates:** event delegation to solve stale closure indices; full DOM re-render as a state sync strategy; CSS custom properties for theming; the simplest possible client-side persistence layer.

**Tradeoff:** the type system is the runtime. A misnamed variable or wrong index silently produces an incorrect UI state.

### 2. typescript -- "Make it safe"

The same app reimplemented in TypeScript 5 with strict mode enabled (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`). Compiled to ES6 with source maps and declaration files. Uses native ES2015 modules loaded directly by the browser.

**What it demonstrates:** compile-time null safety; explicit import-vs-type distinctions; a compiler pipeline that produces debuggable output; module architecture without a bundler.

**Tradeoff:** adds a build step (`tsc`) and requires type annotations everywhere. The type safety gains are real but the app is small enough that most type errors would be caught by manual testing anyway.

### 3. oop -- "Make it maintainable"

The most feature-rich variant. Uses an ES6 class (`App`) to encapsulate state and behavior. Adds dark/light theme toggle, inline editing via prompt, checkboxes for completion state, and an empty-state illustration.

**What it demonstrates:** class-based encapsulation with private fields (`#data`); separating concerns into methods (`_addTasks`, `_deleteTasks`, `_editTasks`, `_renderTasks`); runtime theme switching via inline style manipulation; dual localStorage keys for tasks and completion state.

**Tradeoff:** class methods that directly manipulate the DOM (querySelector, style properties) blur the separation of concerns. The theme logic is scattered across the class rather than isolated in a single style-swap function. The prompt-based edit pattern is functional but disrupts user flow.

---

## Repository Structure

```
todo-app-variants/
├── README.md                 # This file
├── functional-js/            # Procedural JavaScript variant
│   ├── index.html
│   ├── style.css
│   └── app.js
├── typescript/               # TypeScript variant
│   ├── index.html
│   ├── tsconfig.json
│   ├── src/
│   │   ├── interfaces.ts
│   │   ├── view.ts
│   │   └── controller.ts
│   └── public/
│       ├── style.css
│       └── *.js (compiled)
└── oop/                      # Object-Oriented variant
    ├── index.html
    ├── style.css
    ├── app.js
    └── images/
```

---

## Common Architecture

All three variants share the same foundation:

| Concern | Implementation |
|---|---|
| Persistence | `localStorage` with JSON serialization |
| Rendering | `innerHTML` wipe + `insertAdjacentHTML` rebuild |
| Styling | Vanilla CSS, no preprocessor |
| Hosting | Static file serve, no backend |

---

## Getting Started

```bash
git clone <repo-url>
cd todo-app-variants

# Open any variant directly in a browser
open functional-js/index.html
# or
open typescript/index.html
# or
open oop/index.html
```

The TypeScript variant requires compilation if you modify source files:

```bash
cd typescript
npx tsc
```
