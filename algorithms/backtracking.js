registerAlgorithm({
  id: 'backtracking',
  name: 'Backtracking',
  category: 'Recursion',
  tagline: 'Build an answer one choice at a time; undo the choice and try the next.',
  complexity: { time: 'O(2ⁿ) for subsets, O(n!) for permutations', space: 'O(n) recursion depth' },

  definition: `
    A DFS over choices. At each step: choose an option, recurse to make the remaining choices, then un-choose (backtrack) and try the next option.
    The current partial answer lives in one list (path) that you append to and pop from.
    Prune early: stop a branch as soon as it can no longer lead to a valid answer.
  `,

  signals: [
    '"Return ALL" subsets, permutations, combinations, partitions',
    'Puzzles with constraints: N-Queens, Sudoku, word search',
    'Input is small (n ≤ ~20) because the answer count is exponential',
  ],

  template: `
    def subsets(nums):
        result, path = [], []

        def backtrack(start):
            result.append(path[:])          # every path is a subset
            for i in range(start, len(nums)):
                path.append(nums[i])        # choose
                backtrack(i + 1)            # explore
                path.pop()                  # un-choose

        backtrack(0)
        return result
  `,

  problems: [
    { num: 78, title: 'Subsets', difficulty: 'Medium', note: 'Record every path.' },
    { num: 46, title: 'Permutations', difficulty: 'Medium', note: 'Track which numbers are used.' },
    { num: 39, title: 'Combination Sum', difficulty: 'Medium', note: 'Reuse allowed: recurse with i, not i + 1.' },
    { num: 79, title: 'Word Search', difficulty: 'Medium', note: 'Grid DFS, unmark cell on the way back.' },
    { num: 131, title: 'Palindrome Partitioning', difficulty: 'Medium', note: 'Cut only where the prefix is a palindrome.' },
    { num: 51, title: 'N-Queens', difficulty: 'Hard', note: 'Prune with column and diagonal sets.' },
  ],

  applications: [
    { title: 'Constraint solvers', detail: 'Sudoku, scheduling and SAT solvers search choices and backtrack on conflict.' },
    { title: 'Regex engines', detail: 'Try one way to match; on failure, back up and try another.' },
    { title: 'Game AI', detail: 'Search moves in puzzles and board games.' },
  ],

  visualization: {
    type: 'array',
    title: 'Subsets of [1, 2, 3]',
    legend: ['active', 'window'],
    steps() {
      const nums = [1, 2, 3];
      const path = [];
      const result = [];
      const frames = [];
      const snap = (note, cur) => frames.push({ rows: [
        { label: 'nums', values: nums, states: Object.fromEntries([...(cur !== undefined ? [[cur, 'active']] : [])]), pointers: cur !== undefined ? { [cur]: 'i' } : {} },
        { label: 'path', values: [...path], states: Object.fromEntries(path.map((_, i) => [i, 'window'])), hideIndex: true },
      ], vars: { results: result.length, subsets: result.map((r) => `[${r.join(',')}]`).join(' ') }, note });
      const bt = (start) => {
        result.push([...path]);
        snap(`Record [${path.join(', ')}] as a subset.`);
        for (let i = start; i < nums.length; i++) {
          path.push(nums[i]);
          snap(`Choose ${nums[i]} → path = [${path.join(', ')}].`, i);
          bt(i + 1);
          path.pop();
          snap(`Un-choose ${nums[i]} (backtrack) → path = [${path.join(', ')}].`, i);
        }
      };
      bt(0);
      snap(`Done: ${result.length} subsets (2³ = 8).`);
      return frames;
    },
  },
});
