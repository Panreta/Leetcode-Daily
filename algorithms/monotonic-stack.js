registerAlgorithm({
  id: 'monotonic-stack',
  name: 'Monotonic Stack',
  category: 'Stack & Queue',
  tagline: 'A stack kept in sorted order; popping reveals the "next greater/smaller" element.',
  complexity: { time: 'O(n)', space: 'O(n)' },

  definition: `
    Walk the array and keep a stack whose values are always decreasing (or increasing).
    When a new value breaks the order, pop until the order is fixed. Every popped item has just found its "next greater element": the new value.
    Each index is pushed and popped once, so the total work is O(n).
  `,

  signals: [
    '"Next greater / smaller element" or "how many days until warmer"',
    'Nearest taller bar to the left or right',
    'Largest rectangle, trapping water, stock span',
  ],

  template: `
    def daily_temperatures(temps):
        answer = [0] * len(temps)
        stack = []                       # indices, temps are decreasing
        for i, t in enumerate(temps):
            while stack and temps[stack[-1]] < t:
                j = stack.pop()
                answer[j] = i - j        # i is j's next warmer day
            stack.append(i)
        return answer
  `,

  problems: [
    { num: 496, title: 'Next Greater Element I', difficulty: 'Easy', note: 'Stack + map of answers.' },
    { num: 739, title: 'Daily Temperatures', difficulty: 'Medium', note: 'Store indices, answer = i - j.' },
    { num: 901, title: 'Online Stock Span', difficulty: 'Medium', note: 'Pop smaller prices, add their spans.' },
    { num: 853, title: 'Car Fleet', difficulty: 'Medium', note: 'Sort by position, stack of arrival times.' },
    { num: 84, title: 'Largest Rectangle in Histogram', difficulty: 'Hard', note: 'Increasing stack; pop = bar\'s right limit.' },
  ],

  applications: [
    { title: 'Stock analysis', detail: 'Span of days a price stayed below today\'s price.' },
    { title: 'Compilers & parsers', detail: 'Operator-precedence parsing pops operators with higher priority.' },
    { title: 'Skyline / UI layout', detail: 'Finding which buildings or elements are visible from one side.' },
  ],

  visualization: {
    type: 'array',
    title: 'Daily Temperatures: temps = [73, 74, 75, 71, 69, 72, 76, 73]',
    legend: ['active', 'window', 'found'],
    steps() {
      const t = [73, 74, 75, 71, 69, 72, 76, 73];
      const ans = Array(t.length).fill(null);
      const stack = [];
      const frames = [];
      const snap = (i, note, popped) => {
        const states = {};
        stack.forEach((j) => (states[j] = 'window'));
        if (popped !== undefined) states[popped] = 'found';
        states[i] = 'active';
        frames.push({ rows: [
          { label: 'temps', values: t, states, pointers: { [i]: 'i' } },
          { label: 'answer', values: [...ans], states: popped !== undefined ? { [popped]: 'found' } : {} },
          { label: 'stack', values: stack.map((j) => t[j]), hideIndex: true },
        ], note });
      };
      for (let i = 0; i < t.length; i++) {
        while (stack.length && t[stack[stack.length - 1]] < t[i]) {
          const j = stack.pop();
          ans[j] = i - j;
          snap(i, `${t[i]} > ${t[j]}: pop day ${j}. Its next warmer day is ${i}, so answer[${j}] = ${i - j}.`, j);
        }
        stack.push(i);
        snap(i, `Push day ${i} (${t[i]}). Stack stays decreasing.`);
      }
      stack.forEach((j) => (ans[j] = 0));
      frames.push({ rows: [{ label: 'temps', values: t }, { label: 'answer', values: ans, states: Object.fromEntries(ans.map((_, i) => [i, 'done'])) }], note: 'Days left on the stack never get warmer: answer 0.' });
      return frames;
    },
  },
});
