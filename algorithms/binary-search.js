registerAlgorithm({
  id: 'binary-search',
  name: 'Binary Search',
  category: 'Searching',
  tagline: 'Cut the search space in half every step.',
  complexity: { time: 'O(log n)', space: 'O(1)' },

  definition: `
    On sorted data (or any yes/no condition that flips only once), check the middle and throw away the half that cannot contain the answer.
    n items need only about log2(n) checks: 1,000,000 items -> about 20 steps.
    "Binary search on the answer": guess an answer, check if it works, and halve the range of guesses.
  `,

  signals: [
    'Input is sorted, or rotated sorted',
    'Need better than O(n)',
    '"Minimum value that works" / "maximum value that works" (e.g. smallest speed, capacity)',
  ],

  template: `
    def binary_search(nums, target):
        lo, hi = 0, len(nums) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                lo = mid + 1           # answer is on the right
            else:
                hi = mid - 1           # answer is on the left
        return -1

    # Find the first value where ok(x) is True
    def first_true(lo, hi, ok):
        while lo < hi:
            mid = (lo + hi) // 2
            if ok(mid):
                hi = mid
            else:
                lo = mid + 1
        return lo
  `,

  problems: [
    { num: 704, title: 'Binary Search', difficulty: 'Easy', note: 'The basic template.' },
    { num: 35, title: 'Search Insert Position', difficulty: 'Easy', note: 'Return lo when not found.' },
    { num: 74, title: 'Search a 2D Matrix', difficulty: 'Medium', note: 'Treat the matrix as one sorted list.' },
    { num: 33, title: 'Search in Rotated Sorted Array', difficulty: 'Medium', note: 'One half is always sorted.' },
    { num: 875, title: 'Koko Eating Bananas', difficulty: 'Medium', note: 'Binary search on the eating speed.' },
    { num: 4, title: 'Median of Two Sorted Arrays', difficulty: 'Hard', note: 'Binary search on the partition point.' },
  ],

  applications: [
    { title: 'git bisect', detail: 'Finds the commit that introduced a bug in log(n) test runs.' },
    { title: 'Database B-tree indexes', detail: 'Each node is searched with binary search to find a row.' },
    { title: 'Standard libraries', detail: "Python's bisect module, C++ lower_bound, Java Arrays.binarySearch." },
  ],

  visualization: {
    type: 'array',
    title: 'Search for 23 in a sorted array',
    legend: ['window', 'active', 'dim', 'found'],
    steps() {
      const nums = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target = 23;
      const frames = [];
      let lo = 0, hi = nums.length - 1;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        const states = Object.fromEntries(nums.map((_, i) => [i, i < lo || i > hi ? 'dim' : 'window']));
        const ptr = {};
        for (const [i, name] of [[lo, 'lo'], [mid, 'mid'], [hi, 'hi']]) ptr[i] = ptr[i] ? `${ptr[i]}/${name}` : name;
        if (nums[mid] === target) {
          frames.push({ rows: [{ label: 'nums', values: nums, states: { ...states, [mid]: 'found' }, pointers: ptr }], vars: { lo, mid, hi }, note: `nums[${mid}] = ${target}. Found at index ${mid}.` });
          break;
        }
        const goRight = nums[mid] < target;
        frames.push({ rows: [{ label: 'nums', values: nums, states: { ...states, [mid]: 'active' }, pointers: ptr }], vars: { lo, mid, hi },
          note: goRight ? `nums[mid] = ${nums[mid]} < ${target}: drop the left half, lo = mid + 1.` : `nums[mid] = ${nums[mid]} > ${target}: drop the right half, hi = mid - 1.` });
        if (goRight) lo = mid + 1; else hi = mid - 1;
      }
      return frames;
    },
  },
});
