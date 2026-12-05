// Step-by-step visualizer.
//
// An algorithm's `visualization.steps()` returns an array of frames.
// The renderer is picked by `visualization.type`:
//
//   "array": frame = { rows: [{ label, values, states: {idx: state}, pointers: {idx: "L"} }], vars, note }
//   "grid":  frame = { grid: [[...]], states: {"r,c": state}, vars, note }   ("#" cell = wall)
//   "graph": visualization also has { nodes: [{id, x, y}], edges: [[a, b]], directed }
//            frame = { nodeStates: {id: state}, edgeStates: {"a-b": state}, nodeTags: {id: text}, vars, note }
//
// States: window | active | done | found | bad | dim | empty

const Visualizer = (() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function renderArray(frame) {
    return frame.rows.map((row) => {
      const states = row.states || {};
      const ptrs = row.pointers || {};
      const cells = row.values.map((v, i) => `
        <div class="cell-wrap">
          <div class="cell ${states[i] || ''}">${v === null || v === undefined ? '' : esc(v)}</div>
          <div class="cell-idx">${row.hideIndex ? '' : i}</div>
          <div class="cell-ptr">${ptrs[i] ? esc(ptrs[i]) : ''}</div>
        </div>`).join('');
      return `<div class="arr-row"><div class="arr-label">${esc(row.label || '')}</div><div class="arr-cells">${cells || '<div class="cell empty">.</div>'}</div></div>`;
    }).join('');
  }

  function renderGrid(frame) {
    const states = frame.states || {};
    const cols = frame.grid[0].length;
    let html = `<div class="grid" style="grid-template-columns: repeat(${cols}, 36px)">`;
    frame.grid.forEach((row, r) => row.forEach((v, c) => {
      const cls = v === '#' ? 'wall' : (states[`${r},${c}`] || '');
      html += `<div class="cell ${cls}">${v === '#' ? '' : esc(v)}</div>`;
    }));
    return html + '</div>';
  }

  function renderGraph(frame, vis) {
    const R = 20;
    const pos = Object.fromEntries(vis.nodes.map((n) => [n.id, n]));
    const w = Math.max(...vis.nodes.map((n) => n.x)) + 50;
    const h = Math.max(...vis.nodes.map((n) => n.y)) + 50;
    const es = frame.edgeStates || {};
    const ns = frame.nodeStates || {};
    const tags = frame.nodeTags || {};
    let svg = `<svg class="viz-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs><marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path class="arrowhead" d="M0,0 L10,5 L0,10 z"/></marker></defs>`;
    for (const [a, b] of vis.edges) {
      const p = pos[a], q = pos[b];
      const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
      const x1 = p.x + (dx / len) * R, y1 = p.y + (dy / len) * R;
      const x2 = q.x - (dx / len) * (R + 2), y2 = q.y - (dy / len) * (R + 2);
      const st = es[`${a}-${b}`] || es[`${b}-${a}`] || '';
      svg += `<line class="edge ${st}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${vis.directed ? 'marker-end="url(#arrow)"' : ''}/>`;
    }
    for (const n of vis.nodes) {
      svg += `<g class="node ${ns[n.id] || ''}"><circle cx="${n.x}" cy="${n.y}" r="${R}"/>
        <text x="${n.x}" y="${n.y}">${esc(n.label ?? n.id)}</text>
        ${tags[n.id] !== undefined ? `<text class="tag" x="${n.x}" y="${n.y + R + 13}">${esc(tags[n.id])}</text>` : ''}</g>`;
    }
    return svg + '</svg>';
  }

  const renderers = { array: renderArray, grid: renderGrid, graph: renderGraph };

  const LEGEND_LABELS = {
    window: 'window / range', active: 'current', done: 'visited / processed',
    found: 'answer', bad: 'rejected', dim: 'out of range',
  };

  function mount(container, vis) {
    let frames;
    try {
      frames = vis.steps();
    } catch (err) {
      container.innerHTML = `<p class="viz-note">Visualization error: ${esc(err.message)}</p>`;
      return;
    }
    let i = 0;
    let timer = null;

    const legend = vis.legend || [];
    container.innerHTML = `
      ${vis.title ? `<p class="viz-title">${esc(vis.title)}</p>` : ''}
      <div class="viz-stage"></div>
      <div class="viz-vars"></div>
      <div class="viz-note"></div>
      <div class="viz-controls">
        <button class="btn" data-act="reset" title="Restart">⏮</button>
        <button class="btn" data-act="prev" title="Previous step">◀</button>
        <button class="btn" data-act="play" title="Play / pause">▶ Play</button>
        <button class="btn" data-act="next" title="Next step">▶</button>
        <span class="step"></span>
        <label>speed <input type="range" min="150" max="1500" step="50" value="700" style="direction: rtl"></label>
      </div>
      ${legend.length ? `<div class="legend">${legend.map((s) => {
        const [state, label] = Array.isArray(s) ? s : [s, LEGEND_LABELS[s]];
        return `<span><i style="background: var(--${state})"></i>${esc(label)}</span>`;
      }).join('')}</div>` : ''}`;

    const stage = container.querySelector('.viz-stage');
    const vars = container.querySelector('.viz-vars');
    const note = container.querySelector('.viz-note');
    const step = container.querySelector('.step');
    const playBtn = container.querySelector('[data-act=play]');
    const speed = container.querySelector('input[type=range]');

    function draw() {
      const f = frames[i];
      stage.innerHTML = renderers[vis.type](f, vis);
      vars.innerHTML = Object.entries(f.vars || {})
        .map(([k, v]) => `<span class="pill">${esc(k)} = <b>${esc(typeof v === 'object' ? JSON.stringify(v) : v)}</b></span>`).join('');
      note.textContent = f.note || '';
      step.textContent = `${i + 1} / ${frames.length}`;
    }
    function stop() {
      clearInterval(timer); timer = null; playBtn.textContent = '▶ Play';
    }
    function play() {
      if (i >= frames.length - 1) i = 0;
      playBtn.textContent = '⏸ Pause';
      timer = setInterval(() => {
        if (i >= frames.length - 1) return stop();
        i++; draw();
      }, +speed.value);
    }

    container.querySelector('.viz-controls').addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (!act) return;
      if (act === 'play') return timer ? stop() : play();
      stop();
      if (act === 'reset') i = 0;
      if (act === 'prev') i = Math.max(0, i - 1);
      if (act === 'next') i = Math.min(frames.length - 1, i + 1);
      draw();
    });
    speed.addEventListener('change', () => { if (timer) { stop(); play(); } });

    draw();
    return stop;
  }

  return { mount };
})();
