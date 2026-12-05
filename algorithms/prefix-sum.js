registerAlgorithm({
  id: 'prefix-sum',
  name: 'Prefix Sum',
  category: 'Array & String',
  tagline: 'Pre-add the array once so any range sum is one subtraction.',
  complexity: { time: 'O(n) build, O(1) per query', space: 'O(n)' },

  definition: `
    prefix[i] is the sum of the first i numbers. Then the sum of nums[l..r] is prefix[r + 1] - prefix[l].
    Combine it with a hash map ("how many times have I seen prefix - k?") to count subarrays with a target sum in one pass.
  `,

  signals: [
    'Many "sum of range [l, r]" queries',
    'Count subarrays whose sum equals k (works with negatives)',
    'Running balance / cumulative total',
  ],

  template: `
    def subarray_sum(nums, k):
        count = 0
        prefix = 0
        seen = {0: 1}                  # prefix sum -> how many times seen
        for x in nums:
            prefix += x
            count += seen.get(prefix - k, 0)
            seen[prefix] = seen.get(prefix, 0) + 1
        return count
  `,

  problems: [
    { num: 303, title: 'Range Sum Query - Immutable', slug: 'range-sum-query-immutable', difficulty: 'Easy', note: 'Plain prefix array.' },
    { num: 724, title: 'Find Pivot Index', difficulty: 'Easy', note: 'Left sum == total - left - nums[i].' },
    { num: 560, title: 'Subarray Sum Equals K', difficulty: 'Medium', note: 'Prefix sum + hash map of counts.' },
    { num: 238, title: 'Product of Array Except Self', difficulty: 'Medium', note: 'Prefix and suffix products.' },
    { num: 304, title: 'Range Sum Query 2D - Immutable', slug: 'range-sum-query-2d-immutable', difficulty: 'Medium', note: '2D prefix with inclusion-exclusion.' },
  ],

  applications: [
    { title: "Summed-area tables in images", detail: "A 2D prefix sum of pixel values lets you get the total brightness of any rectangle with 4 lookups. Face detection (Viola-Jones) checks thousands of rectangles per image this way. Box blur filters use the same trick to run in constant time per pixel." },
    { title: "Analytics and reporting", detail: "Storing cumulative totals, like revenue up to each day, turns \"sales between March 3 and June 10\" into one subtraction. Data warehouses precompute these running totals. Queries stay fast no matter how long the date range is." },
    { title: "Fenwick and segment trees", detail: "Plain prefix sums break when values change, since one update shifts every later sum. Fenwick trees store partial prefix sums so both updates and range queries take O(log n). They are used in leaderboards, counting inversions and competitive programming." },
    { title: "Memory allocators and layout", detail: "To place items of different sizes one after another, each item's start offset is the prefix sum of the sizes before it. Compilers lay out struct fields and GPUs assign output positions this way. On GPUs this is the parallel \"scan\" operation." },
  ],

  visualization: {
    type: 'array',
    title: 'Build prefix sums, then query sum(nums[1..3])',
    legend: ['active', 'done', 'window', 'found'],
    steps() {
      const nums = [3, 1, 4, 1, 5, 9];
      const prefix = [0];
      const frames = [];
      const rows = (ns, ps, pp = {}) => [
        { label: 'nums', values: nums, states: ns },
        { label: 'prefix', values: [...prefix, ...Array(nums.length + 1 - prefix.length).fill(null)], states: ps, pointers: pp },
      ];
      frames.push({ rows: rows({}, { 0: 'done' }), note: 'prefix[0] = 0 (sum of nothing).' });
      for (let i = 0; i < nums.length; i++) {
        prefix.push(prefix[i] + nums[i]);
        frames.push({ rows: rows({ [i]: 'active' }, { [i]: 'done', [i + 1]: 'active' }),
          note: `prefix[${i + 1}] = prefix[${i}] + nums[${i}] = ${prefix[i]} + ${nums[i]} = ${prefix[i + 1]}` });
      }
      const l = 1, r = 3;
      frames.push({ rows: rows({ 1: 'window', 2: 'window', 3: 'window' }, { [l]: 'active', [r + 1]: 'active' }, { [l]: 'l', [r + 1]: 'r+1' }),
        vars: { answer: prefix[r + 1] - prefix[l] },
        note: `sum(nums[1..3]) = prefix[4] - prefix[1] = ${prefix[r + 1]} - ${prefix[l]} = ${prefix[r + 1] - prefix[l]}. One subtraction, no loop.` });
      return frames;
    },
  },
});
