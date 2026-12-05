registerAlgorithm({
  id: 'greedy',
  name: 'Greedy',
  category: 'Optimization',
  tagline: 'Make the choice that looks best right now, and never go back.',
  complexity: { time: 'Usually O(n) or O(n log n) with sorting', space: 'O(1)' },

  definition: `
    At each step, take the locally best option and commit to it. No undo, no table of subproblems.
    It is fast and simple, but only correct when you can argue a local best choice never hurts the final answer (often via "exchange argument": swapping in the greedy choice never makes things worse).
    Often starts by sorting (by end time, by size, by ratio).
  `,

  signals: [
    'Intervals: schedule the most meetings, remove fewest overlaps',
    '"Can you reach the end?" / minimum jumps',
    'A DP solution exists but only the best option at each step matters',
  ],

  template: `
    def can_jump(nums):
        farthest = 0
        for i, step in enumerate(nums):
            if i > farthest:            # stuck before reaching i
                return False
            farthest = max(farthest, i + step)
        return True

    def erase_overlap_intervals(intervals):
        intervals.sort(key=lambda x: x[1])   # earliest end first
        end, removed = float('-inf'), 0
        for s, e in intervals:
            if s >= end:
                end = e                  # keep it
            else:
                removed += 1             # overlaps, drop it
        return removed
  `,

  problems: [
    { num: 122, title: 'Best Time to Buy and Sell Stock II', difficulty: 'Medium', note: 'Take every upward step.' },
    { num: 55, title: 'Jump Game', difficulty: 'Medium', note: 'Track the farthest reachable index.' },
    { num: 45, title: 'Jump Game II', difficulty: 'Medium', note: 'BFS-like levels of reach.' },
    { num: 435, title: 'Non-overlapping Intervals', difficulty: 'Medium', note: 'Sort by end, keep earliest finishers.' },
    { num: 134, title: 'Gas Station', difficulty: 'Medium', note: 'Reset start when tank goes negative.' },
    { num: 763, title: 'Partition Labels', difficulty: 'Medium', note: 'Extend the cut to each letter\'s last index.' },
  ],

  applications: [
    { title: "Huffman coding", detail: "Compression formats like ZIP and JPEG give short codes to common symbols and long codes to rare ones. Huffman's algorithm repeatedly merges the two rarest symbols, a greedy choice that is proven optimal. It uses a heap to find those two quickly." },
    { title: "Dijkstra's and Prim's algorithms", detail: "Dijkstra always finalizes the closest unvisited node; Prim always adds the cheapest edge to the growing tree. Both are greedy and both are proven correct. Map navigation and network design rely on them." },
    { title: "Scheduling", detail: "To fit the most meetings in one room, always pick the meeting that ends earliest. This greedy rule is optimal and is used in calendar and booking systems. CPU schedulers use \"shortest job first\" to reduce average waiting time." },
    { title: "Making change and load balancing", detail: "Cash systems give change using the largest coin first, which is optimal for normal currencies. Load balancers send each new request to the least busy server. Both are fast greedy rules that are good enough in practice." },
  ],

  visualization: {
    type: 'array',
    title: 'Jump Game: nums = [2, 3, 1, 1, 0, 4]. Can we reach the last index?',
    legend: ['active', 'window', 'bad'],
    steps() {
      const nums = [2, 3, 1, 1, 0, 4];
      const frames = [];
      let far = 0;
      const reach = (f) => Object.fromEntries(nums.map((_, i) => [i, i <= f ? 'window' : '']));
      for (let i = 0; i < nums.length; i++) {
        if (i > far) {
          frames.push({ rows: [{ label: 'nums', values: nums, states: { ...reach(far), [i]: 'bad' }, pointers: { [i]: 'i', [far]: 'far' } }], vars: { farthest: far },
            note: `Index ${i} is past the farthest reachable (${far}). Stuck: return False.` });
          return frames;
        }
        const old = far;
        far = Math.max(far, i + nums[i]);
        const ptr = i === far ? { [i]: 'i/far' } : { [i]: 'i', [Math.min(far, nums.length - 1)]: 'far' };
        frames.push({ rows: [{ label: 'nums', values: nums, states: { ...reach(far), [i]: 'active' }, pointers: ptr }], vars: { farthest: far },
          note: `From ${i} we can jump up to ${nums[i]}: reach ${i + nums[i]}. ${far > old ? `Farthest grows to ${far}.` : `Farthest stays ${far}.`}` });
        if (far >= nums.length - 1) {
          frames.push({ rows: [{ label: 'nums', values: nums, states: { ...reach(far), [nums.length - 1]: 'found' } }], vars: { farthest: far },
            note: 'The last index is reachable. Return True. Greedy never had to try specific jump paths.' });
          return frames;
        }
      }
      return frames;
    },
  },
});
