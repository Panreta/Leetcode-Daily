registerAlgorithm({
  id: 'topological-sort',
  name: 'Topological Sort',
  category: 'Graph',
  tagline: 'Order tasks so every task comes after the tasks it depends on.',
  complexity: { time: 'O(V + E)', space: 'O(V + E)' },

  definition: `
    Works on a directed graph with no cycles (a DAG). An edge a -> b means "a must come before b".
    Kahn's algorithm: count each node's in-degree (number of arrows pointing in). Put all in-degree 0 nodes in a queue.
    Take one out, add it to the order, and lower its neighbors' in-degree; any that reach 0 join the queue.
    If the order has fewer nodes than the graph, there is a cycle.
  `,

  signals: [
    'Prerequisites, dependencies, "must happen before"',
    'Can all tasks be finished? (cycle detection in a directed graph)',
    'Build an order from pairwise rules (alien dictionary)',
  ],

  template: `
    from collections import deque

    def find_order(n, prerequisites):
        graph = [[] for _ in range(n)]
        indegree = [0] * n
        for course, pre in prerequisites:
            graph[pre].append(course)
            indegree[course] += 1

        queue = deque(i for i in range(n) if indegree[i] == 0)
        order = []
        while queue:
            node = queue.popleft()
            order.append(node)
            for nxt in graph[node]:
                indegree[nxt] -= 1
                if indegree[nxt] == 0:
                    queue.append(nxt)
        return order if len(order) == n else []   # [] means a cycle
  `,

  problems: [
    { num: 207, title: 'Course Schedule', difficulty: 'Medium', note: 'Can we finish? = no cycle.' },
    { num: 210, title: 'Course Schedule II', difficulty: 'Medium', note: 'Return the order itself.' },
    { num: 802, title: 'Find Eventual Safe States', difficulty: 'Medium', note: 'Topo sort on the reversed graph.' },
    { num: 269, title: 'Alien Dictionary', difficulty: 'Hard', note: 'Letters are nodes; adjacent words give edges.' },
  ],

  applications: [
    { title: "Build systems", detail: "Make, Bazel and webpack must compile a file's dependencies before the file itself. They build a graph of \"needs\" edges and topologically sort it. Nodes with in-degree 0 at the same time can even be built in parallel." },
    { title: "Package managers", detail: "pip, npm and apt install packages so every dependency is installed first. A topological sort of the dependency graph gives that order. If the sort fails, there is a circular dependency and the tool reports an error." },
    { title: "Workflow and CI pipelines", detail: "Airflow, GitHub Actions and data pipelines describe jobs as a DAG: test runs after build, deploy after test. The scheduler runs a job once all its parents finish, which is Kahn's algorithm in real time." },
    { title: "Spreadsheets", detail: "When you change a cell, Excel must recalculate every formula that depends on it, in the right order. It keeps a dependency graph of cells and recalculates in topological order. A cycle shows up as a \"circular reference\" warning." },
  ],

  visualization: {
    type: 'graph',
    title: 'Course order. Arrow a → b: take a before b. Small number = current in-degree.',
    directed: true,
    nodes: [
      { id: 0, x: 50, y: 60 }, { id: 1, x: 50, y: 190 },
      { id: 2, x: 190, y: 60 }, { id: 3, x: 190, y: 190 },
      { id: 4, x: 330, y: 125 }, { id: 5, x: 450, y: 125 },
    ],
    edges: [[0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]],
    legend: ['window', 'active', 'done'],
    steps() {
      const n = 6;
      const edges = this.edges;
      const adj = Array.from({ length: n }, () => []);
      const indeg = Array(n).fill(0);
      for (const [a, b] of edges) { adj[a].push(b); indeg[b]++; }
      const frames = [];
      const nodeStates = {};
      const edgeStates = {};
      const order = [];
      const queue = [];
      for (let i = 0; i < n; i++) if (indeg[i] === 0) { queue.push(i); nodeStates[i] = 'window'; }
      const snap = (note) => frames.push({ nodeStates: { ...nodeStates }, edgeStates: { ...edgeStates }, nodeTags: Object.fromEntries(indeg.map((d, i) => [i, d])),
        vars: { queue: `[${queue.join(', ')}]`, order: `[${order.join(', ')}]` }, note });
      snap(`Nodes with in-degree 0 (${queue.join(', ')}) have no prerequisites. Put them in the queue.`);
      while (queue.length) {
        const u = queue.shift();
        order.push(u);
        nodeStates[u] = 'active';
        const freed = [];
        for (const v of adj[u]) {
          indeg[v]--;
          edgeStates[`${u}-${v}`] = 'dim';
          if (indeg[v] === 0) { queue.push(v); nodeStates[v] = 'window'; freed.push(v); }
        }
        snap(`Take ${u}. Remove its arrows. ${freed.length ? `${freed.join(', ')} now ha${freed.length > 1 ? 've' : 's'} in-degree 0 → queue.` : 'No new node is free yet.'}`);
        nodeStates[u] = 'done';
      }
      snap(`Order: ${order.join(' → ')}. All ${n} nodes placed, so there is no cycle.`);
      return frames;
    },
  },
});
