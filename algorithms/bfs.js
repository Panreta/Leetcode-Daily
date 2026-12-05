registerAlgorithm({
  id: 'bfs',
  name: 'Breadth-First Search (BFS)',
  category: 'Graph',
  tagline: 'Explore level by level with a queue; the first time you reach a node is the shortest way.',
  complexity: { time: 'O(V + E)', space: 'O(V)' },

  definition: `
    Start from the source, visit all neighbors at distance 1, then all at distance 2, and so on.
    A queue (collections.deque) keeps the order: first in, first out. Mark nodes visited when you add them to the queue so nothing is added twice.
    In an unweighted graph or grid, BFS gives the shortest path.
  `,

  signals: [
    'Shortest path / fewest steps in an unweighted graph or grid',
    'Level-order traversal of a tree',
    'Spreading from many sources at once (rotting oranges, walls and gates)',
  ],

  template: `
    from collections import deque

    def shortest_path(grid, start, end):
        rows, cols = len(grid), len(grid[0])
        queue = deque([(start, 0)])
        visited = {start}
        while queue:
            (r, c), dist = queue.popleft()
            if (r, c) == end:
                return dist
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols \\
                        and grid[nr][nc] != '#' and (nr, nc) not in visited:
                    visited.add((nr, nc))
                    queue.append(((nr, nc), dist + 1))
        return -1
  `,

  problems: [
    { num: 102, title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', note: 'Process the queue one level at a time.' },
    { num: 994, title: 'Rotting Oranges', difficulty: 'Medium', note: 'Multi-source BFS, count minutes.' },
    { num: 1091, title: 'Shortest Path in Binary Matrix', difficulty: 'Medium', note: '8-direction grid BFS.' },
    { num: 286, title: 'Walls and Gates', difficulty: 'Medium', note: 'Start BFS from every gate.' },
    { num: 127, title: 'Word Ladder', difficulty: 'Hard', note: 'Each word is a node; neighbors differ by one letter.' },
  ],

  applications: [
    { title: "Social networks", detail: "\"People you may know\" looks at friends of your friends: nodes at distance 2. BFS from your profile finds them level by level. LinkedIn's 1st, 2nd and 3rd degree connections are BFS levels." },
    { title: "Web crawlers", detail: "A crawler starts from seed pages, puts their links in a queue, and visits pages in that order. BFS reaches pages close to the seeds first, which tend to be the important ones. A visited set stops it from fetching the same page twice." },
    { title: "Network routing and broadcasting", detail: "Finding the fewest hops between two machines is BFS on the network graph. Broadcast protocols flood a message to neighbors, then their neighbors, in BFS order. Peer-to-peer systems use this to find who has a file." },
    { title: "Game and robot pathfinding", detail: "On a grid map where each move costs the same, BFS from the player finds the shortest path to any target. Running BFS from the target gives every cell its distance, so many enemies can chase the player cheaply. A* builds on this idea with a distance estimate." },
  ],

  visualization: {
    type: 'grid',
    title: 'Shortest path from S to E (# = wall). Numbers = distance from S.',
    legend: ['active', 'window', 'done', 'found', ['wall', 'wall']],
    steps() {
      const raw = ['S..#..', '##.#.#', '......', '.####.', '....#E'];
      const g = raw.map((r) => r.split(''));
      const R = g.length, C = g[0].length;
      const end = [4, 5];
      const frames = [];
      const view = g.map((r) => r.map((v) => (v === '.' ? '' : v)));
      const visited = new Map([['0,0', null]]);
      const queue = [[0, 0, 0]];
      const states = { '0,0': 'window' };
      view[0][0] = 'S';
      const snap = (note, extra = {}) => frames.push({
        grid: view.map((r) => [...r]), states: { ...states, ...extra },
        vars: { queue: queue.map(([r, c]) => `(${r},${c})`).join(' ') || 'empty' }, note });
      snap('Put S in the queue.');
      while (queue.length) {
        const [r, c, d] = queue.shift();
        states[`${r},${c}`] = 'active';
        if (r === end[0] && c === end[1]) {
          const path = {};
          for (let k = `${r},${c}`; k; k = visited.get(k)) path[k] = 'found';
          snap(`Reached E at distance ${d}. Follow parents back to S for the path.`, path);
          return frames;
        }
        const added = [];
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc, key = `${nr},${nc}`;
          if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] === '#' || visited.has(key)) continue;
          visited.set(key, `${r},${c}`);
          queue.push([nr, nc, d + 1]);
          states[key] = 'window';
          if (g[nr][nc] !== 'E') view[nr][nc] = d + 1;
          added.push(`(${nr},${nc})`);
        }
        snap(`Pop (${r},${c}) at distance ${d}. ${added.length ? `Add neighbors ${added.join(' ')} with distance ${d + 1}.` : 'No new neighbors.'}`);
        states[`${r},${c}`] = 'done';
      }
      return frames;
    },
  },
});
