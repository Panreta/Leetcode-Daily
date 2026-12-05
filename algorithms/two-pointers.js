registerAlgorithm({
  id: 'two-pointers',
  name: 'Two Pointers',
  category: 'Array & String',
  tagline: 'Move two indices toward each other (or together) to skip work a nested loop would do.',
  complexity: { time: 'O(n)', space: 'O(1)' },

  definition: `
    Keep two indices into the same array. Each step, look at the two values and move one pointer based on a simple rule.
    Because every move throws away options that can never be the answer, one pass replaces the O(n²) "try every pair" loop.
    Most common form: on a sorted array, start at both ends and walk inward.
  `,

  signals: [
    'The array is sorted (or you can sort it)',
    'Find a pair / triplet with a target sum',
    'Compare from both ends (palindrome, reverse)',
    'Remove duplicates or partition in place',
  ],

  template: `
    def two_sum_sorted(nums, target):
        left, right = 0, len(nums) - 1
        while left < right:
            s = nums[left] + nums[right]
            if s == target:
                return [left, right]
            if s < target:
                left += 1      # need a bigger sum
            else:
                right -= 1     # need a smaller sum
        return []
  `,

  problems: [
    { num: 167, title: 'Two Sum II - Input Array Is Sorted', slug: 'two-sum-ii-input-array-is-sorted', difficulty: 'Medium', note: 'Classic inward walk on sorted array.' },
    { num: 125, title: 'Valid Palindrome', difficulty: 'Easy', note: 'Compare both ends, skip non-letters.' },
    { num: 15, title: '3Sum', difficulty: 'Medium', note: 'Fix one number, two-pointer the rest.' },
    { num: 11, title: 'Container With Most Water', difficulty: 'Medium', note: 'Always move the shorter wall.' },
    { num: 26, title: 'Remove Duplicates from Sorted Array', difficulty: 'Easy', note: 'Slow writer, fast reader.' },
    { num: 42, title: 'Trapping Rain Water', difficulty: 'Hard', note: 'Move the side with the smaller max.' },
  ],

  applications: [
    { title: 'Merge step of merge sort', detail: 'One pointer per sorted half, take the smaller value each time.' },
    { title: 'Database merge join', detail: 'Joins two sorted tables by walking both in one pass.' },
    { title: 'diff / version control', detail: 'Walks two files line by line to line up matching parts.' },
  ],

  visualization: {
    type: 'array',
    title: 'Two Sum II: nums = [1, 3, 4, 6, 8, 11], target = 10',
    legend: ['active', 'dim', 'found'],
    steps() {
      const nums = [1, 3, 4, 6, 8, 11], target = 10;
      const frames = [];
      let l = 0, r = nums.length - 1;
      const dims = (l, r) => Object.fromEntries(nums.map((_, i) => [i, i < l || i > r ? 'dim' : '']));
      while (l < r) {
        const s = nums[l] + nums[r];
        const states = { ...dims(l, r), [l]: 'active', [r]: 'active' };
        if (s === target) {
          frames.push({ rows: [{ label: 'nums', values: nums, states: { ...dims(l, r), [l]: 'found', [r]: 'found' }, pointers: { [l]: 'L', [r]: 'R' } }], vars: { sum: s, target }, note: `${nums[l]} + ${nums[r]} = ${target}. Found it!` });
          break;
        }
        frames.push({ rows: [{ label: 'nums', values: nums, states, pointers: { [l]: 'L', [r]: 'R' } }], vars: { sum: s, target },
          note: s < target ? `${s} < ${target}: sum too small, so move L right.` : `${s} > ${target}: sum too big, so move R left.` });
        if (s < target) l++; else r--;
      }
      return frames;
    },
  },
});
