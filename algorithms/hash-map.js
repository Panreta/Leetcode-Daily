registerAlgorithm({
  id: 'hash-map',
  name: 'Hash Map',
  category: 'Array & String',
  tagline: 'Trade memory for speed: remember what you have seen, look it up in O(1).',
  complexity: { time: 'O(n)', space: 'O(n)' },

  definition: `
    A hash map (Python dict) stores key -> value pairs with average O(1) insert and lookup.
    Instead of searching the array again for a partner value, ask the map "have I seen what I need?"
    Also used for counting (Counter) and grouping (defaultdict(list)).
  `,

  signals: [
    'Find a pair whose sum / difference is a target (unsorted input)',
    'Count frequencies, find duplicates',
    'Group items by a shared key (anagrams)',
  ],

  template: `
    def two_sum(nums, target):
        index_of = {}                      # value -> index
        for i, x in enumerate(nums):
            need = target - x
            if need in index_of:
                return [index_of[need], i]
            index_of[x] = i
        return []
  `,

  problems: [
    { num: 1, title: 'Two Sum', difficulty: 'Easy', note: 'Store value -> index, look up target - x.' },
    { num: 217, title: 'Contains Duplicate', difficulty: 'Easy', note: 'Set membership.' },
    { num: 242, title: 'Valid Anagram', difficulty: 'Easy', note: 'Compare Counters.' },
    { num: 49, title: 'Group Anagrams', difficulty: 'Medium', note: 'Key = sorted word.' },
    { num: 128, title: 'Longest Consecutive Sequence', difficulty: 'Medium', note: 'Only start counting at x where x-1 is missing.' },
  ],

  applications: [
    { title: 'Caches', detail: 'Redis, Memcached and browser caches look up results by key.' },
    { title: 'Database indexes', detail: 'Hash indexes find rows by exact key without scanning.' },
    { title: 'Compilers', detail: 'Symbol tables map variable names to their types and addresses.' },
  ],

  visualization: {
    type: 'array',
    title: 'Two Sum: nums = [3, 8, 2, 7], target = 9',
    legend: ['active', 'done', 'found'],
    steps() {
      const nums = [3, 8, 2, 7], target = 9;
      const map = {};
      const frames = [];
      for (let i = 0; i < nums.length; i++) {
        const need = target - nums[i];
        const states = Object.fromEntries(nums.slice(0, i).map((_, j) => [j, 'done']));
        if (need in map) {
          frames.push({ rows: [{ label: 'nums', values: nums, states: { ...states, [map[need]]: 'found', [i]: 'found' }, pointers: { [i]: 'i' } }],
            vars: { need, map: { ...map } }, note: `need = ${target} - ${nums[i]} = ${need}. ${need} is in the map at index ${map[need]}. Answer: [${map[need]}, ${i}].` });
          break;
        }
        frames.push({ rows: [{ label: 'nums', values: nums, states: { ...states, [i]: 'active' }, pointers: { [i]: 'i' } }],
          vars: { need, map: { ...map } }, note: `need = ${target} - ${nums[i]} = ${need}. Not in map. Store ${nums[i]} -> ${i}.` });
        map[nums[i]] = i;
      }
      return frames;
    },
  },
});
