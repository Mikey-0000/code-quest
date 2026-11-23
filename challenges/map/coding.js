// Syntax Village: everyday JavaScript. Strings, arrays, objects and conditions.
// Same format as challenges/bank.js; the first 2 tests are shown as examples.

module.exports = [
  {
    title: "A Friendly Greeting", fn: "greet", params: ["name"],
    description: 'Return the greeting "Hello, NAME!" using the given name.',
    tests: [
      { args: ["Ada"], expected: "Hello, Ada!" },
      { args: ["World"], expected: "Hello, World!" },
      { args: [""], expected: "Hello, !" },
      { args: ["Code Quest"], expected: "Hello, Code Quest!" },
    ],
  },
  {
    title: "Even or Odd", fn: "isEven", params: ["n"],
    description: "Return true if the whole number n is even, otherwise false. Watch out for negative numbers.",
    tests: [
      { args: [4], expected: true },
      { args: [7], expected: false },
      { args: [0], expected: true },
      { args: [-2], expected: true },
      { args: [-3], expected: false },
    ],
  },
  {
    title: "Stay Inside the Walls", fn: "clamp", params: ["n", "min", "max"],
    description: "Return n, but kept between min and max: if it's below min return min, if it's above max return max.",
    tests: [
      { args: [5, 1, 10], expected: 5 },
      { args: [-3, 0, 10], expected: 0 },
      { args: [42, 0, 10], expected: 10 },
      { args: [10, 0, 10], expected: 10 },
      { args: [0, 0, 0], expected: 0 },
    ],
  },
  {
    title: "The Last in Line", fn: "lastItem", params: ["items"],
    description: "Return the last item of the array, or null if the array is empty.",
    tests: [
      { args: [[1, 2, 3]], expected: 3 },
      { args: [[]], expected: null },
      { args: [["a"]], expected: "a" },
      { args: [[null, 5]], expected: 5 },
    ],
  },
  {
    title: "Counting Words", fn: "countWords", params: ["text"],
    description: "Return how many words are in the text. Words are separated by one or more spaces, and there may be spaces at the start or end.",
    tests: [
      { args: ["hello world"], expected: 2 },
      { args: ["  many   spaces here "], expected: 3 },
      { args: [""], expected: 0 },
      { args: ["   "], expected: 0 },
      { args: ["one"], expected: 1 },
    ],
  },
  {
    title: "Echoes", fn: "repeatText", params: ["text", "times"],
    description: "Return the text repeated `times` times, joined together with nothing between.",
    tests: [
      { args: ["ab", 3], expected: "ababab" },
      { args: ["x", 0], expected: "" },
      { args: ["", 5], expected: "" },
      { args: ["hi", 1], expected: "hi" },
    ],
  },
  {
    title: "Digit Collector", fn: "sumDigits", params: ["n"],
    description: "n is a whole number, 0 or more. Return the sum of its digits.",
    tests: [
      { args: [123], expected: 6 },
      { args: [0], expected: 0 },
      { args: [9999], expected: 36 },
      { args: [1000], expected: 1 },
    ],
  },
  {
    title: "Signing Your Name", fn: "initials", params: ["fullName"],
    description: 'Names are separated by single spaces. Return the first letter of each, in capitals, each followed by a dot: "Ada Lovelace" -> "A.L."',
    tests: [
      { args: ["Ada Lovelace"], expected: "A.L." },
      { args: ["grace brewster hopper"], expected: "G.B.H." },
      { args: ["Linus"], expected: "L." },
      { args: ["alan turing"], expected: "A.T." },
    ],
  },
  {
    title: "Counting Steps", fn: "range", params: ["start", "end"],
    description: "Return an array of the whole numbers from start up to (but not including) end. If end isn't bigger than start, return [].",
    tests: [
      { args: [0, 5], expected: [0, 1, 2, 3, 4] },
      { args: [3, 6], expected: [3, 4, 5] },
      { args: [5, 5], expected: [] },
      { args: [7, 3], expected: [] },
      { args: [-2, 1], expected: [-2, -1, 0] },
    ],
  },
  {
    title: "Only the Truth", fn: "countTrue", params: ["values"],
    description: 'Return how many items in the array are exactly the boolean true (not 1, not "true").',
    tests: [
      { args: [[true, false, true]], expected: 2 },
      { args: [[]], expected: 0 },
      { args: [[false, false]], expected: 0 },
      { args: [[true, 1, "true", true]], expected: 2 },
    ],
  },
  {
    title: "The Middle Ground", fn: "average", params: ["numbers"],
    description: "Return the average (mean) of the numbers, or null if the array is empty.",
    tests: [
      { args: [[1, 2, 3]], expected: 2 },
      { args: [[]], expected: null },
      { args: [[10]], expected: 10 },
      { args: [[1, 2]], expected: 1.5 },
      { args: [[-5, 5]], expected: 0 },
    ],
  },
  {
    title: "Zipping Up", fn: "zip", params: ["a", "b"],
    description: "Pair up items in the same position: [a[0], b[0]], [a[1], b[1]], ... Stop when the shorter array runs out.",
    tests: [
      { args: [[1, 2, 3], ["a", "b", "c"]], expected: [[1, "a"], [2, "b"], [3, "c"]] },
      { args: [[1, 2], ["x"]], expected: [[1, "x"]] },
      { args: [[], [1]], expected: [] },
      { args: [[true], [false]], expected: [[true, false]] },
    ],
  },
  {
    title: "Topsy-Turvy", fn: "swapCase", params: ["text"],
    description: "Turn upper-case letters into lower case and lower-case letters into upper case. Leave everything else alone.",
    tests: [
      { args: ["Hello"], expected: "hELLO" },
      { args: ["abc XYZ"], expected: "ABC xyz" },
      { args: [""], expected: "" },
      { args: ["123 Go!"], expected: "123 gO!" },
    ],
  },
  {
    title: "Digits Only", fn: "onlyDigits", params: ["text"],
    description: "Return a string made of just the digits (0-9) in the text, in order.",
    tests: [
      { args: ["a1b2c3"], expected: "123" },
      { args: ["no digits"], expected: "" },
      { args: ["2026-11-23"], expected: "20261123" },
      { args: [""], expected: "" },
    ],
  },
  {
    title: "Alphabetical Keys", fn: "sortedKeys", params: ["obj"],
    description: "Return the object's keys as an array, sorted alphabetically.",
    tests: [
      { args: [{ b: 1, a: 2, c: 3 }], expected: ["a", "b", "c"] },
      { args: [{}], expected: [] },
      { args: [{ zeta: 0, alpha: 0 }], expected: ["alpha", "zeta"] },
      { args: [{ x: 1 }], expected: ["x"] },
    ],
  },
  {
    title: "Mirror Object", fn: "invertObject", params: ["obj"],
    description: "Every value in the object is a different string. Return a new object where the keys and values have swapped places.",
    tests: [
      { args: [{ a: "x", b: "y" }], expected: { x: "a", y: "b" } },
      { args: [{}], expected: {} },
      { args: [{ one: "1" }], expected: { 1: "one" } },
      { args: [{ cat: "meow", dog: "woof" }], expected: { meow: "cat", woof: "dog" } },
    ],
  },
  {
    title: "Sorting by Size", fn: "groupByLength", params: ["words"],
    description: 'Group the words by their length. Return an object whose keys are lengths and whose values are arrays of words with that length, in their original order: ["cat","dog","horse"] -> { 3: ["cat","dog"], 5: ["horse"] }',
    tests: [
      { args: [["cat", "dog", "horse"]], expected: { 3: ["cat", "dog"], 5: ["horse"] } },
      { args: [[]], expected: {} },
      { args: [["a", "bb", "c"]], expected: { 1: ["a", "c"], 2: ["bb"] } },
      { args: [["same", "size"]], expected: { 4: ["same", "size"] } },
    ],
  },
  {
    title: "The Tally Book", fn: "countItems", params: ["items"],
    description: 'The array holds strings. Return an object counting how many times each one appears: ["a","b","a"] -> { a: 2, b: 1 }',
    tests: [
      { args: [["a", "b", "a"]], expected: { a: 2, b: 1 } },
      { args: [[]], expected: {} },
      { args: [["x"]], expected: { x: 1 } },
      { args: [["red", "red", "red"]], expected: { red: 3 } },
    ],
  },
  {
    title: "Seek and Find", fn: "findIndex", params: ["items", "target"],
    description: "Return the position of the first item equal to target, or -1 if it isn't there. Try it with a loop instead of indexOf!",
    tests: [
      { args: [[5, 3, 8], 8], expected: 2 },
      { args: [[5, 3, 8], 4], expected: -1 },
      { args: [[], 1], expected: -1 },
      { args: [[1, 2, 1], 1], expected: 0 },
    ],
  },
  {
    title: "The Turning Wheel", fn: "rotateLeft", params: ["items", "k"],
    description: "Return a new array with the items moved k places to the left, wrapping around: [1,2,3,4,5] by 2 -> [3,4,5,1,2]. k can be bigger than the length.",
    tests: [
      { args: [[1, 2, 3, 4, 5], 2], expected: [3, 4, 5, 1, 2] },
      { args: [[1, 2, 3], 0], expected: [1, 2, 3] },
      { args: [[1, 2, 3], 4], expected: [2, 3, 1] },
      { args: [[], 3], expected: [] },
      { args: [["a", "b"], 2], expected: ["a", "b"] },
    ],
  },
  {
    title: "Twin Arrays", fn: "arraysEqual", params: ["a", "b"],
    description: "Return true if both arrays have the same length and the same items (compared with ===) in the same order.",
    tests: [
      { args: [[1, 2, 3], [1, 2, 3]], expected: true },
      { args: [[1, 2], [2, 1]], expected: false },
      { args: [[], []], expected: true },
      { args: [[1], [1, 1]], expected: false },
      { args: [["1"], [1]], expected: false },
    ],
  },
  {
    title: "Picking Pockets", fn: "pluck", params: ["objects", "key"],
    description: "Return an array of each object's value for the given key. If an object doesn't have that key, use null.",
    tests: [
      { args: [[{ n: 1 }, { n: 2 }], "n"], expected: [1, 2] },
      { args: [[{ name: "Ada", age: 36 }, { name: "Alan", age: 41 }], "name"], expected: ["Ada", "Alan"] },
      { args: [[], "x"], expected: [] },
      { args: [[{ a: 1 }, { b: 2 }], "a"], expected: [1, null] },
    ],
  },
  {
    title: "Too Long; Didn't Read", fn: "truncate", params: ["text", "max"],
    description: 'If the text is no longer than max, return it unchanged. Otherwise return its first (max - 3) characters followed by "...", so the result is exactly max long. max is at least 3.',
    tests: [
      { args: ["Hello, world", 8], expected: "Hello..." },
      { args: ["short", 10], expected: "short" },
      { args: ["exactly", 7], expected: "exactly" },
      { args: ["abcdef", 3], expected: "..." },
    ],
  },
  {
    title: "In Good Order", fn: "isSorted", params: ["numbers"],
    description: "Return true if every number is greater than or equal to the one before it.",
    tests: [
      { args: [[1, 2, 2, 5]], expected: true },
      { args: [[3, 1]], expected: false },
      { args: [[]], expected: true },
      { args: [[7]], expected: true },
      { args: [[1, 3, 2, 4]], expected: false },
    ],
  },
  {
    title: "Camels to Snakes", fn: "camelToSnake", params: ["text"],
    description: 'Convert camelCase to snake_case: put an underscore before each capital letter and make it lower case. "helloWorld" -> "hello_world". The text always starts with a lower-case letter.',
    tests: [
      { args: ["helloWorld"], expected: "hello_world" },
      { args: ["myVariableName"], expected: "my_variable_name" },
      { args: ["already"], expected: "already" },
      { args: ["aB"], expected: "a_b" },
    ],
  },
];
