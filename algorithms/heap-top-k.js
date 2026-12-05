registerAlgorithm({
  id: 'heap-top-k',
  name: 'Heap / Top K',
  category: 'Stack & Queue',
  tagline: 'Always get the smallest (or largest) item fast, even as items keep arriving.',
  complexity: { time: 'O(n log k)', space: 'O(k)' },

  definition: `
    A heap is a tree stored in a list where every parent is <= its children (min-heap). The smallest item is always at index 0.
    Push and pop are O(log n). Python's heapq is a min-heap; push -x for a max-heap.
    Top K trick: keep a min-heap of size k. If it grows past k, pop the smallest. What remains are the k largest.
  `,

  signals: [
    '"K largest / K smallest / K most frequent / K closest"',
    'Merge K sorted lists',
    'Repeatedly take the min or max (scheduling, running median)',
  ],

  template: `
    import heapq

    def kth_largest(nums, k):
        heap = []                       # min-heap of the k largest so far
        for x in nums:
            heapq.heappush(heap, x)
            if len(heap) > k:
                heapq.heappop(heap)     # drop the smallest
        return heap[0]
  `,

  problems: [
    { num: 703, title: 'Kth Largest Element in a Stream', difficulty: 'Easy', note: 'Min-heap of size k.' },
    { num: 1046, title: 'Last Stone Weight', difficulty: 'Easy', note: 'Max-heap with negative numbers.' },
    { num: 215, title: 'Kth Largest Element in an Array', difficulty: 'Medium', note: 'Min-heap of size k.' },
    { num: 347, title: 'Top K Frequent Elements', difficulty: 'Medium', note: 'Count, then heap by frequency.' },
    { num: 23, title: 'Merge k Sorted Lists', difficulty: 'Hard', note: 'Heap holds the head of each list.' },
    { num: 295, title: 'Find Median from Data Stream', difficulty: 'Hard', note: 'Max-heap for low half, min-heap for high half.' },
  ],

  applications: [
    { title: "Operating system schedulers", detail: "The OS keeps ready tasks in a priority queue and always runs the most urgent one next. A heap gives that task in O(1) and inserts new tasks in O(log n). Network routers schedule packets with priority queues the same way." },
    { title: "Dijkstra's shortest path", detail: "Map apps find routes by always expanding the closest unvisited place. A min-heap ordered by distance gives that place quickly. Without the heap, each step would scan every node." },
    { title: "Timers and event loops", detail: "Python's asyncio, Node.js and game engines keep pending timers in a min-heap ordered by deadline. The loop peeks at the top to know how long it can sleep. Adding a timer is O(log n) even with thousands waiting." },
    { title: "Top-K in big data", detail: "\"Top 10 trending searches\" from billions of events cannot sort everything. Each machine keeps a min-heap of size 10 over its data, then the small heaps are merged. Memory stays O(k) no matter how large the input is." },
  ],

  visualization: {
    type: 'array',
    title: '2nd largest of [3, 2, 1, 5, 6, 4] with a min-heap of size k = 2',
    legend: ['active', 'bad', 'found'],
    steps() {
      const nums = [3, 2, 1, 5, 6, 4], k = 2;
      const heap = [];
      const frames = [];
      const push = (x) => { heap.push(x); heap.sort((a, b) => a - b); };
      const show = (i, hs, note) => frames.push({ rows: [
        { label: 'nums', values: nums, states: i >= 0 ? { [i]: 'active' } : {}, pointers: i >= 0 ? { [i]: 'x' } : {} },
        { label: 'heap', values: [...heap], states: hs, hideIndex: true, pointers: heap.length ? { 0: 'top' } : {} },
      ], vars: { size: heap.length, k }, note });
      for (let i = 0; i < nums.length; i++) {
        push(nums[i]);
        show(i, { [heap.indexOf(nums[i])]: 'active' }, `Push ${nums[i]}. Heap keeps the smallest at the top.`);
        if (heap.length > k) {
          show(i, { 0: 'bad' }, `Size ${heap.length} > k. Pop the smallest (${heap[0]}): it can't be in the top ${k}.`);
          heap.shift();
        }
      }
      show(-1, { 0: 'found' }, `Heap = the ${k} largest numbers. The top, ${heap[0]}, is the ${k}nd largest.`);
      return frames;
    },
  },
});
