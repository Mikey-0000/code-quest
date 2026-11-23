// content/roadmap.js — the Treasure Map: the milestones on the road to mastering coding, in order.
//
// Each X has map coordinates (on a 1000 x 640 sea chart), what it covers and why it matters,
// a handbook link, and practice questions. An X turns gold once all its practice is solved.

module.exports = [
  {
    id: "variables", x: 120, y: 520, title: "Variables & Types",
    why: "Every program stores and changes information. Knowing your values' types prevents half of all bugs.",
    points: ["`let` vs `const`", "numbers, strings, booleans, null/undefined", "arrays and objects hold many values"],
    handbook: "coding-variables", practice: ["village-1", "village-10", "village-14"],
  },
  {
    id: "logic", x: 215, y: 420, title: "Conditions & Logic",
    why: "Programs make decisions. Boolean logic is how you express them precisely.",
    points: ["if / else if / else", "=== not ==", "&&, ||, ! and De Morgan's law"],
    handbook: "coding-conditions", practice: ["village-2", "village-3", "citadel-1", "citadel-2", "citadel-3"],
  },
  {
    id: "loops", x: 160, y: 300, title: "Loops",
    why: "Computers shine at repetition. Loops let a few lines handle a million items.",
    points: ["for, for...of, while", "off-by-one errors (< vs <=)", "avoiding infinite loops"],
    handbook: "coding-loops", practice: ["village-6", "village-7", "village-9"],
  },
  {
    id: "functions", x: 255, y: 180, title: "Functions",
    why: "Functions break big problems into small, testable, reusable pieces.",
    points: ["parameters and return values", "arrow functions", "always return something!"],
    handbook: "coding-functions", practice: ["village-12", "village-21", "village-22"],
  },
  {
    id: "arrays", x: 400, y: 120, title: "Arrays",
    why: "Most data comes in lists. map, filter and reduce are your everyday tools.",
    points: ["indexes start at 0", "map / filter / reduce", "slice, includes, sort((a, b) => a - b)"],
    handbook: "coding-arrays", practice: ["village-4", "village-11", "village-20", "village-24"],
  },
  {
    id: "objects", x: 520, y: 215, title: "Objects & Strings",
    why: "Real data has labels. Objects model the world, and strings are everywhere.",
    points: ["keys and values", "objects as counters", "split, slice, toUpperCase, template literals"],
    handbook: "coding-objects", practice: ["village-15", "village-17", "village-18", "village-25"],
  },
  {
    id: "debugging", x: 445, y: 345, title: "Debugging",
    why: "Every programmer writes bugs. Great ones find them fast.",
    points: ["read the error message", "console.log what your code sees", "test the edge cases"],
    handbook: "coding-debugging", practice: ["village-5", "village-23"],
  },
  {
    id: "number-sense", x: 560, y: 470, title: "Number Sense",
    why: "Remainders, digits and rounding come up in more problems than you'd think.",
    points: ["% for remainders and wrap-around", "Math.floor for whole-number division", "0.1 + 0.2 isn't 0.3"],
    handbook: "maths-modulo", practice: ["peaks-7", "peaks-8", "peaks-18", "peaks-21"],
  },
  {
    id: "number-theory", x: 690, y: 560, title: "Primes, GCD & Bases",
    why: "Classic maths that powers hashing, cryptography and lots of puzzles.",
    points: ["test primes up to √n", "Euclid's GCD", "binary and other bases"],
    handbook: "maths-primes", practice: ["peaks-1", "peaks-2", "peaks-10", "peaks-22"],
  },
  {
    id: "big-o", x: 790, y: 455, title: "Big-O Thinking",
    why: "Knowing how your code scales is the difference between instant and never finishing.",
    points: ["O(1), O(log n), O(n), O(n²)", "nested loops multiply", "count the work, not the lines"],
    handbook: "maths-big-o", practice: ["citadel-6", "citadel-7", "citadel-8"],
  },
  {
    id: "data-structures", x: 690, y: 340, title: "Data Structures",
    why: "Choosing the right container makes hard problems easy.",
    points: ["stacks (LIFO) and queues (FIFO)", "Set and Map for O(1) lookups", "when to sort first"],
    handbook: "leetcode-hashing", practice: ["citadel-9", "citadel-10", "grounds-1", "grounds-6"],
  },
  {
    id: "searching", x: 780, y: 220, title: "Searching & Two Pointers",
    why: "Clever scanning turns O(n²) brute force into O(n) or O(log n).",
    points: ["binary search", "two pointers from both ends", "sliding windows"],
    handbook: "leetcode-two-pointers", practice: ["grounds-8", "grounds-9", "grounds-12", "grounds-13"],
  },
  {
    id: "recursion", x: 650, y: 110, title: "Recursion",
    why: "Some problems are naturally self-similar: trees, permutations, divide and conquer.",
    points: ["every recursion needs a base case", "trust the smaller call", "backtracking"],
    handbook: "leetcode-recursion", practice: ["citadel-11", "peaks-4", "grounds-15"],
  },
  {
    id: "dynamic-programming", x: 890, y: 120, title: "Dynamic Programming",
    why: "The final boss of interview problems: remember answers to subproblems instead of redoing them.",
    points: ["find the state and the transition", "build up from small cases", "climb stairs → house robber → edit distance"],
    handbook: "leetcode-dynamic-programming", practice: ["grounds-7", "grounds-20", "grounds-21", "grounds-23"],
  },
  {
    id: "architecture", x: 905, y: 300, title: "Design & Architecture",
    why: "Writing code others (and future you) can understand, change and trust.",
    points: ["single responsibility, DRY", "design patterns: observer, strategy, adapter", "MVC and loose coupling"],
    handbook: null, practice: ["citadel-12", "citadel-14", "citadel-15", "citadel-19", "citadel-20", "citadel-25"],
  },
];
