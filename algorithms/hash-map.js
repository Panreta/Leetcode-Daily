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
    { title: "Caches", detail: "Redis, Memcached and browser caches store results by key, like a URL or user ID. Looking up a key is O(1) on average, so a cache hit is much faster than recomputing or querying a database. Python's @lru_cache is a hash map plus an eviction order." },
    { title: "Database hash indexes and joins", detail: "A hash index maps a key to the rows that contain it, so exact-match lookups skip scanning the table. A hash join builds a hash map from the smaller table, then probes it for each row of the larger one. This is the same idea as Two Sum." },
    { title: "Compilers and interpreters", detail: "A symbol table maps each variable or function name to its type, scope and memory location. Python itself stores object attributes and module globals in dicts. Every name lookup in your program is a hash map lookup." },
    { title: "Deduplication", detail: "Backup tools and storage systems hash each file or block and keep a map from hash to stored copy. If the hash is already in the map, the data is a duplicate and only a reference is saved. Git stores every object by its hash for the same reason." },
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
