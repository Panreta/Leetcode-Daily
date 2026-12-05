# CLAUDE.md

Guidance for Claude Code in this repo. Read this first every session.

## What this project is

A static study website of classic LeetCode algorithm patterns (sliding window, BFS, DP, …).
Every algorithm page has the same four sections:

1. **Definition**: plain definition, "use it when you see" signals, time/space complexity, Python template
2. **Visualization**: step-by-step animation of the algorithm on a small example
3. **LeetCode Problems**: classic problems that use the pattern, with a one-line key idea each
4. **Real-World Applications**: where the algorithm is used in real computer science / software

## How to run

No build step and no dependencies. Open `index.html` in a browser (works from `file://`).
Optional local server: `python3 -m http.server` then visit http://localhost:8000.

## Structure

```
index.html                 page shell
css/style.css              all styles; colors are CSS variables on :root (light + dark)
js/registry.js             registerAlgorithm() collects algorithm objects into window.ALGOS
js/visualizer.js           step player + renderers: "array", "grid", "graph"
js/app.js                  hash routing (#/<id>), sidebar, page rendering, edit mode, export
algorithms/manifest.js     ordered list of algorithm files to load (controls site order)
algorithms/<id>.js         one file per algorithm: all of its content + visualization
```

## Writing rules (the user's preferences)

- **Simple, precise words.** Short sentences, no filler, no jargon without a one-phrase explanation.
  The user will add their own notes, so keep content tight rather than exhaustive.
- **All code is Python** (Python 3, standard library only: `collections`, `heapq`, `functools`, …).
- Problem notes are one short line: the key trick, not the full solution.
- Applications: about 4 per algorithm. Each names a real system/tool and explains in 2–3 sentences
  what problem it solves there and how the algorithm does it (not just a one-line mention).
- Every problem must link to the real LeetCode page. Before adding one, confirm the number and URL slug match
  (e.g. via LeetCode's GraphQL `question(titleSlug)` → `questionFrontendId`); set `slug` if it differs from the title.

## Adding a new algorithm

1. Create `algorithms/<id>.js` (copy an existing file such as `sliding-window.js` as a template).
2. Add `'<id>'` to `window.ALGO_FILES` in `algorithms/manifest.js` where it should appear.
3. Fill every field:

```js
registerAlgorithm({
  id: 'fast-slow-pointers',            // = file name, used in the URL
  name: 'Fast & Slow Pointers',
  category: 'Linked List',             // sidebar group (reuse existing ones when possible)
  tagline: 'One sentence core idea.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  definition: `...`,                   // 2–4 plain sentences; indentation is auto-stripped
  signals: ['...'],                    // phrases in a problem that hint at this pattern
  template: `...`,                     // Python; escape backslashes as \\
  problems: [{ num: 141, title: 'Linked List Cycle', difficulty: 'Easy', note: '...' }],
                                       // add slug: '...' only if the LeetCode URL slug
                                       // differs from the lowercased-dashed title
  applications: [{ title: '...', detail: '...' }],
  visualization: { type: 'array', title: '...', legend: [...], steps() { return frames; } },
});
```

4. Verify: open the page, step through the visualization to the last frame, check the browser console has no errors.

## Visualization frame formats

`steps()` returns an array of frames; it runs with `this` = the visualization object.
Every frame should have a `note` explaining that step in one plain sentence; `vars` (optional) shows key variables as pills.

- `type: 'array'` → `{ rows: [{ label, values, states: {idx: state}, pointers: {idx: 'L'}, hideIndex }], vars, note }`
  Use multiple rows for extra structures (dp table, stack, heap, path).
- `type: 'grid'` → `{ grid: [[...]], states: {'r,c': state}, vars, note }`; a cell value `'#'` renders as a wall.
- `type: 'graph'` → the visualization object also has `nodes: [{id, x, y}]`, `edges: [[a, b]]`, `directed`;
  frame = `{ nodeStates: {id: state}, edgeStates: {'a-b': state}, nodeTags: {id: text}, vars, note }`.

States: `window`, `active`, `done`, `found`, `bad`, `dim`, `empty` (edges also: `done`, `bad`, `active`, `dim`).
`legend` items are a state name or `[cssColorVar, 'label']`.
If a new kind of picture is needed (e.g. binary tree, linked list), add a renderer in `js/visualizer.js` and document it here.

## Edit mode (in the browser)

The Read / ✎ Edit switch in the top bar picks the mode (remembered in `localStorage` key `lc-patterns:mode`). Edit mode makes all text editable (definition, signals, template, problems, applications).
Edits are saved to `localStorage` only (key `lc-patterns:edits`), not to files.
"Export .js" downloads the page as `algorithms/<id>.js`; the user replaces the repo file with it to make the edit permanent.
"+ New algorithm" creates a browser-only page; export it and add it to `manifest.js`.
If the user says they exported/edited a file, re-read it before changing it; their wording is intentional.

## Keep this file current

When you change the structure, data format, frame formats, renderers or writing conventions,
update this CLAUDE.md in the same change. When the user states a new lasting preference about
content or style, add it under "Writing rules".
