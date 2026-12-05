registerAlgorithm({
  id: 'union-find',
  name: 'Union-Find (Disjoint Set)',
  category: 'Graph',
  tagline: 'Track which items are in the same group, and merge groups, in almost O(1).',
  complexity: { time: 'O(α(n)) per operation (≈ constant)', space: 'O(n)' },

  definition: `
    Each item points to a parent; following parents leads to the group's root (its "leader").
    find(x): walk up to the root. union(a, b): point one root at the other.
    Two tricks make it nearly O(1): path compression (point nodes straight at the root while finding) and union by size (attach the smaller tree under the bigger one).
    If find(a) == find(b) before a union, a and b are already connected; in a graph that edge makes a cycle.
  `,

  signals: [
    'Edges arrive one by one; ask "are these connected?"',
    'Count connected components / groups',
    'Detect a cycle in an undirected graph',
    "Kruskal's minimum spanning tree",
  ],

  template: `
    class UnionFind:
        def __init__(self, n):
            self.parent = list(range(n))
            self.size = [1] * n

        def find(self, x):
            if self.parent[x] != x:
                self.parent[x] = self.find(self.parent[x])   # path compression
            return self.parent[x]

        def union(self, a, b):
            ra, rb = self.find(a), self.find(b)
            if ra == rb:
                return False                 # already connected
            if self.size[ra] < self.size[rb]:
                ra, rb = rb, ra
            self.parent[rb] = ra             # small tree under big tree
            self.size[ra] += self.size[rb]
            return True
  `,

  problems: [
    { num: 547, title: 'Number of Provinces', difficulty: 'Medium', note: 'Count roots after all unions.' },
    { num: 684, title: 'Redundant Connection', difficulty: 'Medium', note: 'First edge whose ends share a root.' },
    { num: 323, title: 'Number of Connected Components in an Undirected Graph', difficulty: 'Medium', note: 'Start at n, minus 1 per successful union.' },
    { num: 721, title: 'Accounts Merge', difficulty: 'Medium', note: 'Union emails that share an account.' },
    { num: 1584, title: 'Min Cost to Connect All Points', difficulty: 'Medium', note: "Kruskal's MST." },
  ],

  applications: [
    { title: "Network connectivity", detail: "As cables or links are added, union-find tracks which machines can reach each other. Each link is a union; \"can A talk to B?\" is find(A) == find(B). Both are nearly O(1), so it scales to millions of links." },
    { title: "Image segmentation", detail: "To split an image into regions, neighboring pixels with similar color are unioned into the same set. Each final set is one region, like sky or road. Labeling connected components in medical and satellite images works this way." },
    { title: "Kruskal's minimum spanning tree", detail: "To connect all cities with the cheapest total cable, sort possible links by cost and add each one unless it makes a loop. Union-find checks for the loop: if both ends already share a root, skip it. Used in network design and clustering." },
    { title: "Account and identity merging", detail: "If two accounts share an email or phone number, they likely belong to the same person. Unioning accounts on shared fields groups them into people. Fraud detection and CRM systems use this to link records." },
  ],

  visualization: {
    type: 'graph',
    title: 'Redundant Connection: add edges one by one; tag under each node = its root',
    nodes: [
      { id: 1, x: 60, y: 60 }, { id: 2, x: 200, y: 60 }, { id: 3, x: 340, y: 60 },
      { id: 4, x: 60, y: 190 }, { id: 5, x: 200, y: 190 }, { id: 6, x: 340, y: 190 },
    ],
    edges: [[1, 2], [4, 5], [2, 5], [3, 6], [1, 4], [2, 3]],
    legend: ['active', ['easy', 'edge joined'], ['hard', 'edge makes a cycle']],
    steps() {
      const parent = {};
      for (const n of this.nodes) parent[n.id] = n.id;
      const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      const frames = [];
      const edgeStates = Object.fromEntries(this.edges.map(([a, b]) => [`${a}-${b}`, 'dim']));
      const snap = (note, active = []) => frames.push({
        nodeStates: Object.fromEntries(active.map((x) => [x, 'active'])),
        edgeStates: { ...edgeStates },
        nodeTags: Object.fromEntries(this.nodes.map((n) => [n.id, `root ${find(n.id)}`])),
        vars: { parent: { ...parent } }, note });
      snap('Every node starts as its own group (its own root).');
      for (const [a, b] of this.edges) {
        const ra = find(a), rb = find(b);
        if (ra === rb) {
          edgeStates[`${a}-${b}`] = 'bad';
          snap(`Edge ${a}-${b}: find(${a}) = find(${b}) = ${ra}. Already connected, so this edge makes a cycle. It is the redundant edge.`, [a, b]);
          return frames;
        }
        parent[rb] = ra;
        edgeStates[`${a}-${b}`] = 'done';
        snap(`Edge ${a}-${b}: roots ${ra} and ${rb} differ. Union: parent[${rb}] = ${ra}.`, [a, b]);
      }
      return frames;
    },
  },
});
