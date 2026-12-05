registerAlgorithm({
  id: 'dynamic-programming',
  name: 'Dynamic Programming',
  category: 'Optimization',
  tagline: 'Solve each small subproblem once, save it, and build the big answer from saved answers.',
  complexity: { time: 'O(number of states × work per state)', space: 'O(number of states)' },

  definition: `
    Use DP when a problem breaks into overlapping subproblems and the best answer is built from best answers to smaller parts.
    Steps: 1) define the state, e.g. dp[i] = best answer for the first i items. 2) write the transition, how dp[i] uses earlier values. 3) set base cases. 4) fill in order (bottom-up) or recurse with a cache (top-down, @lru_cache).
  `,

  signals: [
    '"Number of ways", "minimum cost", "maximum profit", "is it possible"',
    'Each choice affects what choices remain (take / skip)',
    'A brute-force recursion that repeats the same calls',
  ],

  template: `
    def rob(nums):
        # dp[i] = most money from the first i houses
        dp = [0] * (len(nums) + 1)
        dp[1] = nums[0]
        for i in range(2, len(nums) + 1):
            skip = dp[i - 1]
            take = dp[i - 2] + nums[i - 1]
            dp[i] = max(skip, take)
        return dp[-1]

    # Top-down version
    from functools import lru_cache

    def rob_memo(nums):
        @lru_cache(None)
        def best(i):                 # best from house i onward
            if i >= len(nums):
                return 0
            return max(best(i + 1), nums[i] + best(i + 2))
        return best(0)
  `,

  problems: [
    { num: 70, title: 'Climbing Stairs', difficulty: 'Easy', note: 'dp[i] = dp[i-1] + dp[i-2].' },
    { num: 198, title: 'House Robber', difficulty: 'Medium', note: 'Take or skip each house.' },
    { num: 322, title: 'Coin Change', difficulty: 'Medium', note: 'dp[a] = 1 + min(dp[a - coin]).' },
    { num: 300, title: 'Longest Increasing Subsequence', difficulty: 'Medium', note: 'dp[i] = longest ending at i.' },
    { num: 1143, title: 'Longest Common Subsequence', difficulty: 'Medium', note: '2D table over both strings.' },
    { num: 72, title: 'Edit Distance', difficulty: 'Medium', note: 'Insert / delete / replace from 3 neighbors.' },
  ],

  applications: [
    { title: "diff and spell check", detail: "Edit distance counts the fewest inserts, deletes and replacements to turn one word into another. Spell checkers suggest words with a small edit distance. diff tools use Longest Common Subsequence to show what changed between files." },
    { title: "Bioinformatics", detail: "Comparing DNA or protein sequences means aligning them with gaps and mismatches. Needleman-Wunsch and Smith-Waterman fill a 2D DP table, just like Edit Distance. These are the base of tools used to study genes and viruses." },
    { title: "Routing and shortest paths", detail: "Bellman-Ford finds shortest paths by improving distances using shorter paths with fewer edges, a DP over path length. Internet routing protocols like RIP are built on it. Floyd-Warshall is a DP that gives all-pairs shortest paths." },
    { title: "Resource allocation", detail: "Choosing which tasks, ads or packages fit a budget for the most value is the knapsack problem. DP over \"items so far, budget left\" finds the best choice. It is used in ad bidding, cloud cost planning and cargo loading." },
  ],

  visualization: {
    type: 'array',
    title: 'House Robber: nums = [2, 7, 9, 3, 1]. dp[i] = most money from the first i houses.',
    legend: ['active', 'window', 'found'],
    steps() {
      const nums = [2, 7, 9, 3, 1];
      const n = nums.length;
      const dp = Array(n + 1).fill(null);
      const frames = [];
      const snap = (note, ns, ds) => frames.push({ rows: [
        { label: 'nums', values: nums, states: ns },
        { label: 'dp', values: [...dp], states: ds },
      ], note });
      dp[0] = 0;
      snap('dp[0] = 0: no houses, no money.', {}, { 0: 'active' });
      dp[1] = nums[0];
      snap(`dp[1] = nums[0] = ${nums[0]}: rob the only house.`, { 0: 'active' }, { 1: 'active' });
      for (let i = 2; i <= n; i++) {
        const skip = dp[i - 1], take = dp[i - 2] + nums[i - 1];
        dp[i] = Math.max(skip, take);
        snap(`House ${i - 1} (${nums[i - 1]}): skip → dp[${i - 1}] = ${skip}; take → dp[${i - 2}] + ${nums[i - 1]} = ${take}. dp[${i}] = ${dp[i]}.`,
          { [i - 1]: 'active' }, { [i - 1]: 'window', [i - 2]: 'window', [i]: 'active' });
      }
      snap(`Answer: dp[${n}] = ${dp[n]} (rob 2 + 9 + 1).`, { 0: 'found', 2: 'found', 4: 'found' }, { [n]: 'found' });
      return frames;
    },
  },
});
