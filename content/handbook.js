// content/handbook.js — the Handbook found in the bottle: the basics of coding, maths and LeetCode.
//
// Each section has a title, paragraphs (text in `backticks` is shown as code), an optional
// code example, and optional `practice` links to World Map questions ("village-3" etc.).

module.exports = [
  {
    id: "coding",
    title: "Coding Basics",
    intro: "The building blocks every program is made from. Learn these and you can read almost any JavaScript.",
    sections: [
      {
        id: "programs",
        title: "What is a program?",
        body: [
          "A program is a list of instructions the computer follows from top to bottom, one at a time. It can remember values, make decisions and repeat things. That's really all there is!",
          "On this site, each challenge asks you to write a function: a named, reusable set of instructions that takes some inputs and gives back an answer.",
        ],
      },
      {
        id: "variables",
        title: "Variables: boxes with names",
        body: [
          "A variable stores a value so you can use it later. Use `const` when the value won't change and `let` when it will. (Avoid the old `var`.)",
        ],
        code: "const name = \"Ada\";   // never reassigned\nlet score = 0;        // will change\nscore = score + 10;   // now 10",
        practice: ["village-1"],
      },
      {
        id: "types",
        title: "Types of values",
        body: [
          "Numbers (`42`, `3.14`), strings of text (`\"hello\"`), booleans (`true`/`false`), `null` (\"nothing on purpose\") and `undefined` (\"never set\").",
          "Two collections hold many values: arrays are ordered lists, `[1, 2, 3]`, and objects are labelled boxes, `{ name: \"Ada\", age: 36 }`. Use `typeof x` to check a value's type.",
        ],
      },
      {
        id: "operators",
        title: "Operators and comparisons",
        body: [
          "Maths: `+ - * /`, plus `%` for the remainder. Compare with `<`, `>`, `<=`, `>=`.",
          "Always compare with `===` and `!==`. The double version `==` converts types first, so `\"1\" == 1` is true, which causes sneaky bugs. Combine conditions with `&&` (and), `||` (or) and `!` (not).",
        ],
        practice: ["village-2", "citadel-1"],
      },
      {
        id: "conditions",
        title: "Making decisions: if / else",
        body: ["Run different code depending on a condition. Conditions are checked in order, and the first true one wins."],
        code: "if (n < 0) {\n  return \"negative\";\n} else if (n === 0) {\n  return \"zero\";\n} else {\n  return \"positive\";\n}",
        practice: ["village-3"],
      },
      {
        id: "loops",
        title: "Loops: doing things again",
        body: [
          "A `for` loop counts. `for...of` walks through each item of an array or string. `while` repeats as long as a condition is true. Make sure it eventually becomes false, or you'll loop forever!",
        ],
        code: "for (let i = 0; i < 3; i++) console.log(i);   // 0 1 2\n\nfor (const fruit of [\"apple\", \"pear\"]) {\n  console.log(fruit);\n}\n\nlet n = 10;\nwhile (n > 1) n = n / 2;",
        practice: ["village-7", "village-19"],
      },
      {
        id: "functions",
        title: "Functions",
        body: [
          "A function takes inputs (parameters) and `return`s an output. A function without a `return` gives back `undefined`, which is the most common beginner bug on this site!",
          "Arrow functions are a shorter way to write small functions.",
        ],
        code: "function add(a, b) {\n  return a + b;\n}\n\nconst double = (x) => x * 2;\n\nadd(2, 3);   // 5\ndouble(4);   // 8",
      },
      {
        id: "arrays",
        title: "Working with arrays",
        body: [
          "Arrays start counting at 0: `list[0]` is the first item and `list[list.length - 1]` the last.",
          "The power tools are `map` (transform every item), `filter` (keep some items) and `reduce` (combine items into one value). Other useful ones: `push`, `includes`, `indexOf`, `slice`, `sort` and `join`.",
        ],
        code: "const nums = [1, 2, 3, 4];\nnums.map((n) => n * 10);          // [10, 20, 30, 40]\nnums.filter((n) => n % 2 === 0);  // [2, 4]\nnums.reduce((sum, n) => sum + n, 0); // 10",
        practice: ["village-4", "village-11", "village-20"],
      },
      {
        id: "objects",
        title: "Objects: labelled data",
        body: [
          "Objects group related values under names (keys). Read with `obj.key` or `obj[\"key\"]`. Loop over them with `Object.keys`, `Object.values` or `Object.entries`.",
          "Objects make great counters: `counts[word] = (counts[word] || 0) + 1`.",
        ],
        code: "const hero = { name: \"Ada\", level: 3 };\nhero.level += 1;\nfor (const [key, value] of Object.entries(hero)) {\n  console.log(key, value);\n}",
        practice: ["village-16", "village-18"],
      },
      {
        id: "strings",
        title: "Strings",
        body: [
          "Strings are like read-only arrays of characters: `text[0]`, `text.length`. Handy methods include `toUpperCase`, `toLowerCase`, `trim`, `split`, `includes`, `slice` and `replace`.",
          "Build strings with template literals: `` `Hello, ${name}!` ``.",
        ],
        practice: ["village-8", "village-13"],
      },
      {
        id: "debugging",
        title: "Debugging like a detective",
        body: [
          "Read the error message: it names the problem and the line. Use `console.log` to print values and check what your code actually sees. Test the examples one at a time, and try tiny inputs like `[]` or `\"\"`.",
          "Most bugs are: a missing `return`, an off-by-one (`<` vs `<=`), using `=` instead of `===`, or forgetting that arrays start at 0.",
        ],
      },
    ],
  },
  {
    id: "maths",
    title: "Mathematics for Coding",
    intro: "You don't need to be a mathematician to code, but these ideas turn up again and again.",
    sections: [
      {
        id: "modulo",
        title: "Remainders: the % operator",
        body: [
          "`a % b` is the remainder after dividing a by b: `17 % 5` is 2. It tests divisibility (`n % 3 === 0`), checks even/odd (`n % 2`), and wraps around (clock arithmetic: `(hour + 5) % 24`).",
          "Watch out: in JavaScript a negative number gives a negative remainder, `-3 % 2` is `-1`. Use `((n % m) + m) % m` to always get a positive result.",
        ],
        practice: ["peaks-8", "peaks-23"],
      },
      {
        id: "integer-division",
        title: "Whole-number division",
        body: [
          "`7 / 2` is `3.5` in JavaScript. For the whole-number part use `Math.floor(7 / 2)` (3), or `Math.trunc` to round toward zero for negative numbers.",
          "Splitting a number into digits combines both: `n % 10` is the last digit and `Math.floor(n / 10)` removes it.",
        ],
        practice: ["village-7", "peaks-7"],
      },
      {
        id: "primes",
        title: "Primes and factors",
        body: [
          "A prime has exactly two divisors: 1 and itself. To test n, you only need to try divisors up to √n, because if n = a × b then one of them is at most √n. That turns a million checks into a thousand.",
        ],
        code: "function isPrime(n) {\n  if (n < 2) return false;\n  for (let d = 2; d * d <= n; d++) {\n    if (n % d === 0) return false;\n  }\n  return true;\n}",
        practice: ["peaks-1", "peaks-9", "peaks-24"],
      },
      {
        id: "gcd",
        title: "GCD and LCM",
        body: [
          "The greatest common divisor of a and b equals the GCD of b and `a % b`. Repeat until the remainder is 0 (Euclid's algorithm, over 2,000 years old and still the fastest way). Then `lcm(a, b) = a * b / gcd(a, b)`.",
        ],
        code: "const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));\ngcd(12, 18); // 6",
        practice: ["peaks-2", "peaks-3"],
      },
      {
        id: "powers-logs",
        title: "Powers and logarithms",
        body: [
          "2¹⁰ = 1024: powers grow incredibly fast. A logarithm asks the reverse: \"how many times do I halve n to reach 1?\" log₂(1,000,000) ≈ 20.",
          "That's why halving algorithms like binary search are so fast. JavaScript numbers are only exact up to `Number.MAX_SAFE_INTEGER` (about 9 quadrillion). Beyond that, use `BigInt` (`10n ** 20n`).",
        ],
        practice: ["peaks-5", "peaks-12"],
      },
      {
        id: "binary",
        title: "Binary and other bases",
        body: [
          "Computers count in base 2: each digit is a power of two. `1011` is 8 + 0 + 2 + 1 = 11. To convert, keep dividing by the base and collect the remainders in reverse.",
          "`n.toString(2)` and `parseInt(\"1011\", 2)` do it for you, but writing them yourself is great practice.",
        ],
        practice: ["peaks-10", "peaks-11", "peaks-22"],
      },
      {
        id: "series",
        title: "Sums and sequences",
        body: [
          "1 + 2 + … + n = n(n + 1) / 2, so a formula can replace a whole loop. Fibonacci numbers (each the sum of the two before) show up in counting problems like \"how many ways to climb stairs\".",
        ],
        practice: ["peaks-13", "peaks-4", "grounds-7"],
      },
      {
        id: "counting",
        title: "Counting: permutations and combinations",
        body: [
          "Ways to arrange n different things in order: n! (n factorial). Ways to choose r things from n when order doesn't matter: \"n choose r\" = n! / (r! (n − r)!).",
          "These tell you how big a search space is, which helps you spot when brute force will be too slow.",
        ],
        practice: ["peaks-25", "peaks-20"],
      },
      {
        id: "floats",
        title: "Floating-point surprises",
        body: [
          "`0.1 + 0.2` is `0.30000000000000004`! Decimals are stored in binary, which can't represent some fractions exactly. Never compare decimals with `===`. Round first (`Math.round(x * 100) / 100`), or work in whole units like pence instead of pounds.",
        ],
        practice: ["peaks-18"],
      },
      {
        id: "big-o",
        title: "Big-O: how code scales",
        body: [
          "Big-O describes how the work grows as the input grows. O(1): the same no matter what. O(log n): halving. O(n): one pass. O(n log n): good sorting. O(n²): a loop inside a loop. O(2ⁿ): trying every subset.",
          "For n = 1,000,000: O(n) is a million steps (instant), and O(n²) is a trillion (far too slow). Spotting this is the key skill for LeetCode.",
        ],
        practice: ["citadel-6", "citadel-7", "citadel-8"],
      },
    ],
  },
  {
    id: "leetcode",
    title: "LeetCode Patterns",
    intro: "Interview problems look endless, but most are built from a dozen patterns. Learn to recognise them.",
    sections: [
      {
        id: "approach",
        title: "How to attack any problem",
        body: [
          "1. Restate the problem in your own words. 2. Work through the examples by hand. 3. Write a simple brute-force solution first, since slow and correct beats fast and wrong. 4. Ask \"what work am I repeating?\" and optimise. 5. Test edge cases: empty input, one item, duplicates, negatives.",
        ],
      },
      {
        id: "hashing",
        title: "Hash maps and sets",
        body: [
          "A `Map` or `Set` answers \"have I seen this before?\" in O(1). That turns many O(n²) double loops into a single O(n) pass. Ask: what do I need to remember about the items I've already passed?",
        ],
        code: "function twoSum(nums, target) {\n  const seen = new Map(); // value -> index\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n}",
        practice: ["grounds-1", "grounds-16", "grounds-17"],
      },
      {
        id: "two-pointers",
        title: "Two pointers",
        body: [
          "Put one pointer at each end (or two at the start) and move them toward each other based on what you see. It works brilliantly on sorted arrays, palindromes and \"container\" problems, in O(n) time and O(1) extra space.",
        ],
        code: "let left = 0, right = arr.length - 1;\nwhile (left < right) {\n  // look at arr[left] and arr[right]...\n  // then move whichever pointer helps\n  left++; // or right--\n}",
        practice: ["grounds-9", "grounds-12", "grounds-13", "grounds-14"],
      },
      {
        id: "sliding-window",
        title: "Sliding window",
        body: [
          "For \"best stretch of consecutive items\" problems, keep a window [start, end]. Grow the end one step at a time, and shrink the start when the window breaks a rule. Each item enters and leaves once, so it's O(n).",
        ],
        practice: ["grounds-2", "grounds-3"],
      },
      {
        id: "binary-search",
        title: "Binary search",
        body: [
          "On sorted data, check the middle and throw away the half that can't contain the answer. That's O(log n). The tricky part is the boundaries: decide whether `hi` is inclusive and stick to it.",
        ],
        code: "let lo = 0, hi = arr.length - 1;\nwhile (lo <= hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (arr[mid] === target) return mid;\n  if (arr[mid] < target) lo = mid + 1;\n  else hi = mid - 1;\n}\nreturn -1;",
        practice: ["grounds-8"],
      },
      {
        id: "stacks",
        title: "Stacks and queues",
        body: [
          "A stack (last in, first out) is perfect for matching brackets, undo, and \"the most recent unfinished thing\". In JavaScript use an array with `push`/`pop`. A queue (first in, first out) handles things in arrival order, which is the heart of breadth-first search.",
        ],
        practice: ["citadel-9", "citadel-10"],
      },
      {
        id: "recursion",
        title: "Recursion and backtracking",
        body: [
          "A recursive function solves a problem by calling itself on a smaller version. Every recursive function needs a base case that stops it. Backtracking builds answers step by step and undoes a step when it hits a dead end, which is how you generate permutations or solve puzzles.",
        ],
        code: "function factorial(n) {\n  if (n <= 1) return 1;          // base case\n  return n * factorial(n - 1);   // smaller problem\n}",
        practice: ["citadel-11"],
      },
      {
        id: "dynamic-programming",
        title: "Dynamic programming",
        body: [
          "When a problem breaks into overlapping smaller problems, solve each small one once and store the answer. Find the \"state\" (what changes between subproblems) and the \"transition\" (how one answer builds from smaller ones).",
          "Climbing stairs: the ways to reach step n = ways(n − 1) + ways(n − 2). House robber: best(i) = max(best(i − 1), best(i − 2) + houses[i]).",
        ],
        code: "function climbStairs(n) {\n  let a = 1, b = 1; // ways to reach steps 0 and 1\n  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];\n  return b;\n}",
        practice: ["grounds-7", "grounds-20", "grounds-21", "grounds-23", "grounds-24"],
      },
      {
        id: "greedy",
        title: "Greedy choices",
        body: [
          "Sometimes taking the best-looking option at each step is guaranteed to give the best overall answer, like tracking the lowest price so far when trading. But check carefully: for coin change with coins [1, 3, 4], greedy picks 4 + 1 + 1 for 6, when 3 + 3 is better.",
        ],
        practice: ["grounds-3", "grounds-19"],
      },
      {
        id: "graphs",
        title: "Grids, trees and graphs",
        body: [
          "Many problems are secretly graphs: cells in a grid, or people and friendships. Depth-first search (DFS, using recursion or a stack) explores as far as possible before backing up. Breadth-first search (BFS, using a queue) explores level by level, which gives you shortest paths.",
          "Always mark visited cells so you don't go round in circles.",
        ],
      },
      {
        id: "edge-cases",
        title: "The edge-case checklist",
        body: [
          "Before submitting, ask yourself: empty input? One item? All items the same? Negative numbers or zero? Very large input (is my Big-O OK)? Duplicates? Already sorted, or reverse sorted? Most hidden tests on this site check exactly these!",
        ],
      },
    ],
  },
];
