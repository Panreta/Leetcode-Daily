registerAlgorithm({
  id: 'dfs',
  name: 'Depth-First Search (DFS)',
  category: 'Graph',
  tagline: 'Go as deep as possible down one path, then back up and try the next.',
  complexity: { time: 'O(V + E)', space: 'O(V) for recursion / stack' },

  definition: `
    From a node, move to an unvisited neighbor, then its neighbor, and so on until stuck; then return and try another branch.
    Written with recursion (the call stack) or an explicit stack. Mark nodes visited so you never loop forever.
    Great for "visit everything connected", tree problems, and checking reachability. It does NOT give shortest paths.
  `,

  signals: [
    'Count connected regions (islands, provinces)',
    'Tree problems: depth, path sum, validate BST',
    'Explore all paths, detect cycles, flood fill',
  ],

  template: `
    def num_islands(grid):
        rows, cols = len(grid), len(grid[0])

        def dfs(r, c):
            if r < 0 or c < 0 or r >= rows or c >= cols or grid[r][c] != '1':
                return
            grid[r][c] = '#'           # mark visited
            dfs(r + 1, c); dfs(r - 1, c)
            dfs(r, c + 1); dfs(r, c - 1)

        count = 0
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] == '1':
                    dfs(r, c)          # sink the whole island
                    count += 1
        return count
  `,

  problems: [
    { num: 104, title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', note: '1 + max(depth(left), depth(right)).' },
    { num: 733, title: 'Flood Fill', difficulty: 'Easy', note: 'Recolor all connected same-color cells.' },
    { num: 200, title: 'Number of Islands', difficulty: 'Medium', note: 'Start a DFS from each unvisited land cell.' },
    { num: 695, title: 'Max Area of Island', difficulty: 'Medium', note: 'DFS returns the size it covered.' },
    { num: 133, title: 'Clone Graph', difficulty: 'Medium', note: 'Map old node -> new node while visiting.' },
    { num: 417, title: 'Pacific Atlantic Water Flow', difficulty: 'Medium', note: 'DFS inward from each ocean\'s edge.' },
  ],

  applications: [
    { title: "Garbage collection", detail: "Python, Java and JavaScript free memory that is no longer reachable. The mark phase does a DFS from roots (global and local variables) and marks every object it reaches. Anything left unmarked is garbage and is freed." },
    { title: "File system tools", detail: "find, du and rm -r walk a directory tree depth-first: go into a folder, finish everything inside, then move on. Python's os.walk does the same. DFS fits trees naturally and only needs memory for the current path." },
    { title: "Paint bucket and flood fill", detail: "The paint bucket in image editors recolors every connected pixel of the same color. It is DFS (or BFS) on the pixel grid, the same as Number of Islands. Games use it to find connected regions of a map." },
    { title: "Dependency and deadlock checks", detail: "Compilers detect circular imports and databases detect deadlocks by looking for cycles. DFS marks nodes as \"in progress\" while exploring; reaching an in-progress node again means a cycle. This is also how a topological order can be built." },
  ],

  visualization: {
    type: 'grid',
    title: 'Number of Islands (1 = land). Each island gets a letter as DFS sinks it.',
    legend: ['active', 'done', ['dim', 'water']],
    steps() {
      const raw = ['11000', '11010', '00100', '00011', '10011'];
      const g = raw.map((r) => r.split(''));
      const R = g.length, C = g[0].length;
      const view = g.map((r) => [...r]);
      const states = {};
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === '0') states[`${r},${c}`] = 'dim';
      const frames = [];
      let count = 0;
      const snap = (note, cur) => frames.push({ grid: view.map((r) => [...r]), states: { ...states, ...(cur ? { [cur]: 'active' } : {}) }, vars: { islands: count }, note });
      const dfs = (r, c, label) => {
        if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] !== '1') return;
        g[r][c] = '#';
        view[r][c] = label;
        snap(`DFS at (${r},${c}): mark it as island ${label}, then try down, up, right, left.`, `${r},${c}`);
        states[`${r},${c}`] = 'done';
        dfs(r + 1, c, label); dfs(r - 1, c, label); dfs(r, c + 1, label); dfs(r, c - 1, label);
      };
      snap('Scan cells left to right, top to bottom.');
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (g[r][c] === '1') {
          count++;
          dfs(r, c, 'ABCDEFG'[count - 1]);
          snap(`Island ${'ABCDEFG'[count - 1]} fully sunk. Count = ${count}. Keep scanning.`);
        }
      }
      snap(`Done: ${count} islands.`);
      return frames;
    },
  },
});
