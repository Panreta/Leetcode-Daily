(() => {
  const STORE_KEY = 'lc-patterns:edits';
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Text fields that edit mode can change (everything except `visualization`).
  const DATA_FIELDS = ['id', 'name', 'category', 'tagline', 'definition', 'signals', 'complexity', 'template', 'problems', 'applications'];

  let base = [];      // algorithms as loaded from algorithms/*.js
  let algos = [];     // base + browser edits
  let editing = false;
  let stopViz = null;

  // ---------- loading ----------

  function loadScripts(files) {
    return files.reduce((p, f) => p.then(() => new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = `algorithms/${f}.js`;
      s.onload = resolve;
      s.onerror = () => { console.error(`Could not load algorithms/${f}.js`); resolve(); };
      document.body.appendChild(s);
    })), Promise.resolve());
  }

  // Strip the shared leading indentation so files can indent template strings nicely.
  function dedent(s) {
    if (typeof s !== 'string') return s;
    const lines = s.replace(/^\n/, '').replace(/\s+$/, '').split('\n');
    const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(indent)).join('\n');
  }

  function normalize(a) {
    return {
      signals: [], problems: [], applications: [], complexity: { time: '', space: '' },
      ...a,
      definition: dedent(a.definition || ''),
      template: dedent(a.template || ''),
    };
  }

  const readEdits = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; } };
  const writeEdits = (e) => { try { localStorage.setItem(STORE_KEY, JSON.stringify(e)); } catch {} };

  function rebuild() {
    const edits = readEdits();
    algos = base.map((a) => (edits[a.id] ? { ...a, ...edits[a.id], visualization: a.visualization } : a));
    for (const [id, e] of Object.entries(edits)) {
      if (e._new && !base.some((a) => a.id === id)) algos.push(normalize(e));
    }
  }

  // ---------- nav ----------

  function renderNav(filter = '') {
    const q = filter.trim().toLowerCase();
    const groups = {};
    for (const a of algos) {
      const hay = `${a.name} ${a.category} ${a.tagline} ${a.problems.map((p) => p.title).join(' ')}`.toLowerCase();
      if (q && !hay.includes(q)) continue;
      (groups[a.category || 'Other'] ||= []).push(a);
    }
    const current = location.hash.slice(2);
    $('#nav-list').innerHTML = Object.entries(groups).map(([cat, list]) => `
      <div class="nav-group"><h4>${esc(cat)}</h4>
        ${list.map((a) => `<a href="#/${a.id}" class="${a.id === current ? 'current' : ''}">${esc(a.name)}</a>`).join('')}
      </div>`).join('') || '<p style="color: var(--muted); font-size: 14px">No match.</p>';
  }

  // ---------- pages ----------

  function renderHome() {
    $('#main').innerHTML = `
      <div class="hero">
        <h1>Classic LeetCode Patterns</h1>
        <p>Each pattern has four parts: a plain definition, a step-by-step visualization,
        the LeetCode problems that use it, and where it shows up in real software. All code is Python.</p>
      </div>
      <div class="cards">
        ${algos.map((a) => `
          <a class="card" href="#/${a.id}">
            <div class="cat">${esc(a.category)}</div>
            <h3>${esc(a.name)}</h3>
            <p>${esc(a.tagline)}</p>
          </a>`).join('')}
      </div>`;
  }

  const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const lcUrl = (p) => `https://leetcode.com/problems/${esc(p.slug || slugify(p.title))}/`;

  function highlight(code) {
    if (window.hljs) return hljs.highlight(code, { language: 'python' }).value;
    return esc(code);
  }

  // `ed(path)` marks an element as editable; the path says where the text goes in the data.
  const ed = (path) => (editing ? `data-edit="${path}" contenteditable="plaintext-only" spellcheck="true"` : '');
  const rowBtns = (path) => `<span class="row-actions edit-only">
      <button class="btn small" data-move="${path}:-1" title="Move up">↑</button>
      <button class="btn small" data-move="${path}:1" title="Move down">↓</button>
      <button class="btn small danger" data-del="${path}" title="Delete">✕</button></span>`;
  const addBtn = (path, label) => `<button class="btn small edit-only" data-add="${path}" style="margin-top: 10px">+ ${label}</button>`;

  function renderAlgo(a) {
    const problems = a.problems.map((p, i) => `
      <tr>
        <td class="num" ${ed(`problems.${i}.num`)}>${esc(p.num)}</td>
        <td>${editing
          ? `<span ${ed(`problems.${i}.title`)}>${esc(p.title)}</span> <a class="ext" href="${lcUrl(p)}" target="_blank" rel="noopener" title="Open on LeetCode">↗</a>`
          : `<a class="lc-link" href="${lcUrl(p)}" target="_blank" rel="noopener" title="Open on LeetCode">${esc(p.title)}<span class="ext">↗</span></a>`}</td>
        ${editing ? `<td style="font-family: var(--mono); font-size: 12px" ${ed(`problems.${i}.slug`)}>${esc(p.slug || '')}</td>` : ''}
        <td><span class="diff ${esc(p.difficulty)}" ${ed(`problems.${i}.difficulty`)}>${esc(p.difficulty)}</span></td>
        <td class="note"><span ${ed(`problems.${i}.note`)}>${esc(p.note)}</span>${rowBtns(`problems.${i}`)}</td>
      </tr>`).join('');

    $('#main').innerHTML = `
      <div class="algo-head">
        <div class="cat" ${ed('category')}>${esc(a.category)}</div>
        <h1 ${ed('name')}>${esc(a.name)}</h1>
        <p class="tagline" ${ed('tagline')}>${esc(a.tagline)}</p>
        <div class="complexity">
          <span class="pill">Time: <span ${ed('complexity.time')}>${esc(a.complexity.time)}</span></span>
          <span class="pill">Space: <span ${ed('complexity.space')}>${esc(a.complexity.space)}</span></span>
        </div>
      </div>

      <section class="block">
        <h2><span class="num">1</span>Definition</h2>
        <p class="prose" ${ed('definition')}>${esc(a.definition)}</p>
        <h3 class="sub">Use it when you see</h3>
        <ul class="plain">${a.signals.map((s, i) => `<li><span ${ed(`signals.${i}`)}>${esc(s)}</span>${rowBtns(`signals.${i}`)}</li>`).join('')}</ul>
        ${addBtn('signals', 'signal')}
        <h3 class="sub">Python template</h3>
        <pre class="code"><code class="hljs language-python" ${ed('template')}>${editing ? esc(a.template) : highlight(a.template)}</code></pre>
      </section>

      <section class="block">
        <h2><span class="num">2</span>Visualization</h2>
        <div id="viz">${a.visualization ? '' : '<p class="viz-note">No visualization yet. Add a <code>visualization</code> object to this algorithm\'s file (see CLAUDE.md).</p>'}</div>
      </section>

      <section class="block">
        <h2><span class="num">3</span>LeetCode Problems</h2>
        <table class="problems">
          <thead><tr><th>#</th><th>Problem</th>${editing ? '<th>Slug (optional)</th>' : ''}<th>Level</th><th>Key idea</th></tr></thead>
          <tbody>${problems}</tbody>
        </table>
        ${addBtn('problems', 'problem')}
      </section>

      <section class="block">
        <h2><span class="num">4</span>Real-World Applications</h2>
        <div class="apps">${a.applications.map((p, i) => `
          <div class="app"><strong ${ed(`applications.${i}.title`)}>${esc(p.title)}</strong>
            <span ${ed(`applications.${i}.detail`)}>${esc(p.detail)}</span>${rowBtns(`applications.${i}`)}</div>`).join('')}
        </div>
        ${addBtn('applications', 'application')}
      </section>`;

    if (stopViz) stopViz();
    stopViz = a.visualization ? Visualizer.mount($('#viz'), a.visualization) : null;
  }

  function route() {
    const id = location.hash.slice(2);
    const a = algos.find((x) => x.id === id);
    if (a) renderAlgo(a); else renderHome();
    document.title = a ? `${a.name} · LeetCode Patterns` : 'LeetCode Patterns';
    renderNav($('#search').value);
    $('#sidebar').classList.remove('open');
  }

  // ---------- editing ----------

  const currentAlgo = () => algos.find((x) => x.id === location.hash.slice(2));

  function editableCopy(a) {
    const copy = {};
    for (const k of DATA_FIELDS) if (a[k] !== undefined) copy[k] = structuredClone(a[k]);
    if (!base.some((b) => b.id === a.id)) copy._new = true;
    return copy;
  }

  function saveCopy(id, copy) {
    const edits = readEdits();
    edits[id] = copy;
    writeEdits(edits);
    rebuild();
    flash('Saved in this browser');
  }

  function setPath(obj, path, value) {
    const keys = path.split('.');
    let o = obj;
    for (const k of keys.slice(0, -1)) o = o[k];
    const last = keys[keys.length - 1];
    o[last] = last === 'num' && /^\d+$/.test(value) ? Number(value) : value;
  }
  const getPath = (obj, path) => path.split('.').reduce((o, k) => o[k], obj);

  function onEditInput(e) {
    const el = e.target.closest('[data-edit]');
    const a = currentAlgo();
    if (!el || !a) return;
    const copy = editableCopy(a);
    setPath(copy, el.dataset.edit, el.innerText.replace(/\n$/, ''));
    saveCopy(a.id, copy);
    if (['name', 'category'].includes(el.dataset.edit)) renderNav($('#search').value);
  }

  const EMPTY = {
    signals: 'New signal',
    problems: { num: 0, title: 'New problem', difficulty: 'Medium', note: '' },
    applications: { title: 'New application', detail: '' },
  };

  function onEditClick(e) {
    const btn = e.target.closest('[data-add],[data-del],[data-move]');
    const a = currentAlgo();
    if (!btn || !a) return;
    const copy = editableCopy(a);
    if (btn.dataset.add) {
      copy[btn.dataset.add].push(structuredClone(EMPTY[btn.dataset.add]));
    } else if (btn.dataset.del) {
      const [list, idx] = btn.dataset.del.split('.');
      copy[list].splice(+idx, 1);
    } else {
      const [path, dir] = btn.dataset.move.split(':');
      const [list, idx] = path.split('.');
      const j = +idx + +dir;
      if (j < 0 || j >= copy[list].length) return;
      [copy[list][idx], copy[list][j]] = [copy[list][j], copy[list][idx]];
    }
    saveCopy(a.id, copy);
    renderAlgo(currentAlgo());
  }

  // Turn an algorithm back into the source of algorithms/<id>.js.
  function toSource(a) {
    const bt = (s) => '`\n' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
      .split('\n').map((l) => (l ? '    ' + l : l)).join('\n') + '\n  `';
    const js = (v) => JSON.stringify(v);
    const list = (arr) => (arr.length ? `[\n${arr.map((x) => `    ${js(x)},`).join('\n')}\n  ]` : '[]');

    let vis = 'null';
    const v = a.visualization;
    if (v) {
      const parts = Object.entries(v).filter(([k]) => k !== 'steps').map(([k, val]) => `    ${k}: ${js(val)},`);
      const fn = v.steps.toString();
      parts.push(`    ${fn.startsWith('steps') ? fn : `steps: ${fn}`},`);
      vis = `{\n${parts.join('\n')}\n  }`;
    }

    return `registerAlgorithm({
  id: ${js(a.id)},
  name: ${js(a.name)},
  category: ${js(a.category)},
  tagline: ${js(a.tagline)},
  complexity: ${js(a.complexity)},

  definition: ${bt(a.definition)},

  signals: ${list(a.signals)},

  template: ${bt(a.template)},

  problems: ${list(a.problems)},

  applications: ${list(a.applications)},

  visualization: ${vis},
});
`;
  }

  function exportCurrent() {
    const a = currentAlgo();
    if (!a) return flash('Open an algorithm page first');
    const blob = new Blob([toSource(a)], { type: 'text/javascript' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${a.id}.js`;
    link.click();
    URL.revokeObjectURL(link.href);
    flash(`Downloaded ${a.id}.js — replace algorithms/${a.id}.js with it`);
  }

  function resetCurrent() {
    const a = currentAlgo();
    if (!a) return;
    const isNew = !base.some((b) => b.id === a.id);
    if (!confirm(isNew ? `Delete "${a.name}" from this browser?` : `Discard your browser edits to "${a.name}"?`)) return;
    const edits = readEdits();
    delete edits[a.id];
    writeEdits(edits);
    rebuild();
    if (isNew) location.hash = '#/'; else route();
  }

  function newAlgorithm() {
    const name = prompt('Algorithm name (e.g. "Fast & Slow Pointers")');
    if (!name) return;
    const id = slugify(name);
    if (algos.some((a) => a.id === id)) return flash(`"${id}" already exists`);
    saveCopy(id, editableCopy(normalize({
      id, name, category: 'Other', tagline: 'One sentence: the core idea.',
      definition: 'What it is, in two or three plain sentences.',
      signals: ['A phrase in the problem that hints at this pattern'],
      complexity: { time: 'O(?)', space: 'O(?)' },
      template: 'def solve(nums):\n    pass',
    })));
    location.hash = `#/${id}`;
  }

  let flashTimer;
  function flash(msg) {
    const s = $('.edit-bar .status');
    if (!s) return;
    s.textContent = msg;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { s.textContent = 'Editing: changes save in this browser'; }, 3500);
  }

  function setEditing(on) {
    editing = on;
    document.body.classList.toggle('editing', on);
    document.querySelectorAll('.mode-toggle button').forEach((b) => b.classList.toggle('on', (b.dataset.mode === 'edit') === on));
    try { localStorage.setItem('lc-patterns:mode', on ? 'edit' : 'read'); } catch {}
    route();
  }

  // ---------- theme ----------

  function applyTheme(t) {
    if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
    const dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    $('#hl-light').disabled = dark;
    $('#hl-dark').disabled = !dark;
  }

  // ---------- boot ----------

  async function boot() {
    let theme = null;
    try { theme = localStorage.getItem('lc-patterns:theme'); } catch {}
    applyTheme(theme);
    $('#theme-btn').onclick = () => {
      const dark = document.documentElement.dataset.theme
        ? document.documentElement.dataset.theme === 'dark'
        : matchMedia('(prefers-color-scheme: dark)').matches;
      const next = dark ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('lc-patterns:theme', next); } catch {}
    };

    await loadScripts(window.ALGO_FILES || []);
    base = window.ALGOS.map(normalize);
    rebuild();

    document.body.insertAdjacentHTML('beforeend', `
      <div class="edit-bar">
        <span class="status">Editing: changes save in this browser</span>
        <button class="btn small" id="export-btn" title="Download this page as an algorithms/<id>.js file">⬇ Export .js</button>
        <button class="btn small" id="new-btn">+ New algorithm</button>
        <button class="btn small danger" id="reset-btn">Reset page</button>
      </div>`);
    $('#export-btn').onclick = exportCurrent;
    $('#new-btn').onclick = newAlgorithm;
    $('#reset-btn').onclick = resetCurrent;

    document.querySelectorAll('.mode-toggle button').forEach((b) => {
      b.onclick = () => setEditing(b.dataset.mode === 'edit');
    });
    try { editing = localStorage.getItem('lc-patterns:mode') === 'edit'; } catch {}
    $('#menu-btn').onclick = () => $('#sidebar').classList.toggle('open');
    $('#search').oninput = (e) => renderNav(e.target.value);
    $('#main').addEventListener('input', onEditInput);
    $('#main').addEventListener('click', onEditClick);
    window.addEventListener('hashchange', route);
    setEditing(editing);
  }

  boot();
})();
