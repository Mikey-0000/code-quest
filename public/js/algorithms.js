// public/js/algorithms.js — algorithms written as step-by-step generators for the Observatory.
// Each `yield` is one frame of the animation, describing what the algorithm is looking at.
// (Also loaded by Node in the tests.)

const Algorithms = {
  // Bubble sort: compare neighbours and swap them if they're the wrong way round.
  *bubbleSort(input) {
    const a = [...input];
    let comparisons = 0;
    let swaps = 0;
    for (let end = a.length - 1; end > 0; end--) {
      let swappedThisPass = false;
      for (let i = 0; i < end; i++) {
        comparisons++;
        yield { array: [...a], comparing: [i, i + 1], sortedFrom: end + 1, comparisons, swaps, note: `Compare ${a[i]} and ${a[i + 1]}` };
        if (a[i] > a[i + 1]) {
          [a[i], a[i + 1]] = [a[i + 1], a[i]];
          swaps++;
          swappedThisPass = true;
          yield { array: [...a], swapped: [i, i + 1], sortedFrom: end + 1, comparisons, swaps, note: `${a[i + 1]} is bigger than ${a[i]}, so swap them` };
        }
      }
      if (!swappedThisPass) break; // a whole pass with no swaps: already sorted
    }
    yield { array: [...a], sortedFrom: 0, comparisons, swaps, done: true, note: `Sorted! ${comparisons} comparisons and ${swaps} swaps.` };
  },

  // Binary search: look in the middle, then throw away the half that can't hold the target.
  *binarySearch(sorted, target) {
    let lo = 0;
    let hi = sorted.length - 1;
    let steps = 0;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      steps++;
      yield { lo, hi, mid, steps, note: `Look in the middle: index ${mid} holds ${sorted[mid]}` };
      if (sorted[mid] === target) {
        yield { lo, hi, mid, found: mid, steps, done: true, note: `Found ${target} at index ${mid} in just ${steps} step${steps === 1 ? "" : "s"}!` };
        return;
      }
      if (sorted[mid] < target) {
        lo = mid + 1;
        yield { lo, hi, mid, steps, note: `${sorted[mid]} is less than ${target}, so throw away the left half` };
      } else {
        hi = mid - 1;
        yield { lo, hi, mid, steps, note: `${sorted[mid]} is more than ${target}, so throw away the right half` };
      }
    }
    yield { lo, hi, found: -1, steps, done: true, note: `${target} isn't there. Proved in ${steps} steps.` };
  },

  // Breadth-first search on a grid: explore outward in rings, which finds a shortest path.
  // grid[row][col] is true for a wall. start/end are [row, col].
  *bfs(grid, start, end) {
    const rows = grid.length;
    const cols = grid[0].length;
    const key = (r, c) => `${r},${c}`;
    const visited = new Set([key(...start)]);
    const previous = new Map();
    const queue = [start];
    while (queue.length) {
      const [r, c] = queue.shift();
      if (r === end[0] && c === end[1]) {
        const path = [];
        for (let k = key(r, c); k; k = previous.get(k)) path.unshift(k);
        yield { visited: [...visited], frontier: [], path, done: true, note: `Found a shortest path: ${path.length - 1} steps, after exploring ${visited.size} squares.` };
        return;
      }
      for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] || visited.has(key(nr, nc))) continue;
        visited.add(key(nr, nc));
        previous.set(key(nr, nc), key(r, c));
        queue.push([nr, nc]);
      }
      yield { visited: [...visited], frontier: queue.map(([qr, qc]) => key(qr, qc)), current: key(r, c), note: `Exploring outward… ${visited.size} squares reached` };
    }
    yield { visited: [...visited], frontier: [], path: null, done: true, note: "No path! The walls block every route." };
  },
};

if (typeof module !== "undefined") module.exports = Algorithms;
else window.Algorithms = Algorithms;
