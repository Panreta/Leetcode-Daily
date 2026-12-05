registerAlgorithm({
  id: 'sliding-window',
  name: 'Sliding Window',
  category: 'Array & String',
  tagline: 'Keep a range [left, right] that grows on the right and shrinks on the left.',
  complexity: { time: 'O(n)', space: 'O(k) for the window contents' },

  definition: `
    A window is a contiguous range of the array. Expand it by moving right forward; when the window breaks a rule, shrink it by moving left forward.
    Each index enters and leaves the window at most once, so the whole scan is O(n) instead of checking every subarray.
  `,

  signals: [
    'Longest / shortest contiguous subarray or substring',
    '"At most K" distinct, "no repeating", or a sum limit',
    'Fixed-size window of length k (moving average, max of each window)',
  ],

  template: `
    def longest_without_repeat(s):
        seen = set()
        left = best = 0
        for right, ch in enumerate(s):
            while ch in seen:          # window is invalid -> shrink
                seen.remove(s[left])
                left += 1
            seen.add(ch)               # window is valid again
            best = max(best, right - left + 1)
        return best
  `,

  problems: [
    { num: 3, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', note: 'Shrink while a duplicate is inside.' },
    { num: 209, title: 'Minimum Size Subarray Sum', difficulty: 'Medium', note: 'Shrink while sum >= target, record length.' },
    { num: 424, title: 'Longest Repeating Character Replacement', difficulty: 'Medium', note: 'Valid if length - maxCount <= k.' },
    { num: 567, title: 'Permutation in String', difficulty: 'Medium', note: 'Fixed window, compare letter counts.' },
    { num: 76, title: 'Minimum Window Substring', difficulty: 'Hard', note: 'Expand until valid, then shrink to minimum.' },
    { num: 239, title: 'Sliding Window Maximum', difficulty: 'Hard', note: 'Fixed window + monotonic deque.' },
  ],

  applications: [
    { title: 'TCP flow control', detail: 'The sender may have only a window of unacknowledged bytes in flight.' },
    { title: 'Rate limiting', detail: 'Count requests in the last N seconds to block abusive clients.' },
    { title: 'Streaming metrics', detail: 'Moving averages and "errors in the last 5 minutes" dashboards.' },
  ],

  visualization: {
    type: 'array',
    title: 'Longest substring without repeating characters: s = "abcabcbb"',
    legend: ['window', 'active', 'bad'],
    steps() {
      const s = 'abcabcbb'.split('');
      const frames = [];
      const seen = new Set();
      let left = 0, best = 0;
      const win = (l, r) => Object.fromEntries(s.map((_, i) => [i, i >= l && i <= r ? 'window' : '']));
      for (let right = 0; right < s.length; right++) {
        while (seen.has(s[right])) {
          frames.push({ rows: [{ label: 's', values: s, states: { ...win(left, right - 1), [right]: 'bad' }, pointers: { [left]: 'L', [right]: 'R' } }],
            vars: { window: [...seen].join(''), best }, note: `'${s[right]}' is already in the window. Remove '${s[left]}' and move L right.` });
          seen.delete(s[left]); left++;
        }
        seen.add(s[right]);
        best = Math.max(best, right - left + 1);
        const p = left === right ? { [left]: 'L R' } : { [left]: 'L', [right]: 'R' };
        frames.push({ rows: [{ label: 's', values: s, states: { ...win(left, right), [right]: 'active' }, pointers: p }],
          vars: { window: [...seen].join(''), best }, note: `Add '${s[right]}'. Window "${s.slice(left, right + 1).join('')}" has length ${right - left + 1}.` });
      }
      frames.push({ rows: [{ label: 's', values: s, states: {} }], vars: { best }, note: `Done. Longest substring without repeats has length ${best}.` });
      return frames;
    },
  },
});
