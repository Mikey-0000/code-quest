// The Proving Grounds: classic interview-style algorithm problems (the kind found on LeetCode),
// in our own words. Same format as challenges/bank.js; the first 2 tests are shown as examples.

module.exports = [
  {
    title: "Seen It Before", fn: "containsDuplicate", params: ["nums"],
    description: "Return true if any value appears at least twice in the array, otherwise false. Aim for one pass using a Set.",
    tests: [
      { args: [[1, 2, 3, 1]], expected: true },
      { args: [[1, 2, 3]], expected: false },
      { args: [[]], expected: false },
      { args: [[5, 5]], expected: true },
    ],
  },
  {
    title: "The Richest Stretch", fn: "maxSubarraySum", params: ["nums"],
    description: "Find the run of one or more consecutive numbers with the largest sum, and return that sum. (Look up Kadane's algorithm.)",
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[5, 4, -1, 7, 8]], expected: 23 },
      { args: [[1]], expected: 1 },
      { args: [[-3, -1, -2]], expected: -1 },
    ],
  },
  {
    title: "Buy Low, Sell High", fn: "maxProfit", params: ["prices"],
    description: "prices[i] is the price on day i. Buy once and sell once on a later day. Return the biggest profit possible, or 0 if you can't make one.",
    tests: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { args: [[7, 6, 4, 3, 1]], expected: 0 },
      { args: [[]], expected: 0 },
      { args: [[2, 4, 1]], expected: 2 },
      { args: [[3, 8, 1, 9]], expected: 8 },
    ],
  },
  {
    title: "Zeros to the Back", fn: "moveZeros", params: ["nums"],
    description: "Return the array with every 0 moved to the end, keeping the other numbers in their original order.",
    tests: [
      { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
      { args: [[0, 0, 1]], expected: [1, 0, 0] },
      { args: [[0]], expected: [0] },
      { args: [[1, 2]], expected: [1, 2] },
    ],
  },
  {
    title: "The Lonely One", fn: "singleNumber", params: ["nums"],
    description: "Every number appears exactly twice except one. Return that one. (There's a clever trick with XOR: ^)",
    tests: [
      { args: [[2, 2, 1]], expected: 1 },
      { args: [[4, 1, 2, 1, 2]], expected: 4 },
      { args: [[7]], expected: 7 },
      { args: [[-1, 3, 3]], expected: -1 },
    ],
  },
  {
    title: "The Majority Rules", fn: "majorityElement", params: ["nums"],
    description: "One value appears in more than half of the positions. Return it.",
    tests: [
      { args: [[3, 2, 3]], expected: 3 },
      { args: [[2, 2, 1, 1, 1, 2, 2]], expected: 2 },
      { args: [[9]], expected: 9 },
      { args: [[1, 1, 2]], expected: 1 },
    ],
  },
  {
    title: "Climbing the Tower", fn: "climbStairs", params: ["n"],
    description: "You climb a staircase of n steps, taking 1 or 2 steps at a time. Return how many different ways there are to reach the top.",
    tests: [
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
      { args: [1], expected: 1 },
      { args: [5], expected: 8 },
      { args: [10], expected: 89 },
    ],
  },
  {
    title: "Halving the Search", fn: "binarySearch", params: ["sorted", "target"],
    description: "sorted is in ascending order with no repeats. Return the index of target, or -1. Use binary search: check the middle and throw away half each time.",
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[], 1], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[1, 3, 5, 7, 9, 11, 13], 1], expected: 0 },
    ],
  },
  {
    title: "Two Rivers Meet", fn: "mergeSorted", params: ["a", "b"],
    description: "a and b are each sorted ascending. Return one sorted array with all their items. Try walking both with two pointers instead of calling sort.",
    tests: [
      { args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6] },
      { args: [[], [1]], expected: [1] },
      { args: [[1, 1], [1]], expected: [1, 1, 1] },
      { args: [[0, 10], [5]], expected: [0, 5, 10] },
    ],
  },
  {
    title: "Everyone But Me", fn: "productExceptSelf", params: ["nums"],
    description: "Return an array where position i holds the product of every number except nums[i]. Can you do it without division?",
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[2, 3]], expected: [3, 2] },
      { args: [[5, 1, 1]], expected: [1, 5, 5] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
    ],
  },
  {
    title: "Shared Beginnings", fn: "longestCommonPrefix", params: ["words"],
    description: 'Return the longest string that every word starts with ("" if none, or if there are no words).',
    tests: [
      { args: [["flower", "flow", "flight"]], expected: "fl" },
      { args: [["dog", "racecar", "car"]], expected: "" },
      { args: [["alone"]], expected: "alone" },
      { args: [[]], expected: "" },
      { args: [["same", "same"]], expected: "same" },
    ],
  },
  {
    title: "Hidden in Plain Sight", fn: "isSubsequence", params: ["s", "t"],
    description: 'Return true if you can get s by deleting some (or no) characters from t without changing the order of the rest. "ace" is hidden in "abcde".',
    tests: [
      { args: ["abc", "ahbgdc"], expected: true },
      { args: ["axc", "ahbgdc"], expected: false },
      { args: ["", "abc"], expected: true },
      { args: ["abc", ""], expected: false },
      { args: ["aaa", "aa"], expected: false },
    ],
  },
  {
    title: "The Widest Reservoir", fn: "maxWaterArea", params: ["heights"],
    description: "heights[i] is a wall at position i. Pick two walls; the water between them is (distance between them) x (the shorter wall). Return the most water possible. Hint: two pointers from the ends.",
    tests: [
      { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
      { args: [[1, 1]], expected: 1 },
      { args: [[4, 3, 2, 1, 4]], expected: 16 },
      { args: [[1, 2, 1]], expected: 2 },
    ],
  },
  {
    title: "Three Make Nothing", fn: "threeSumZero", params: ["nums"],
    description: "Find every different set of three numbers (at different positions) that add up to 0. Return each triple sorted ascending, and the list of triples sorted too, with no duplicates.",
    tests: [
      { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
      { args: [[0, 1, 1]], expected: [] },
      { args: [[0, 0, 0]], expected: [[0, 0, 0]] },
      { args: [[-2, 0, 1, 1, 2]], expected: [[-2, 0, 2], [-2, 1, 1]] },
    ],
  },
  {
    title: "Turning the Map", fn: "rotateMatrix", params: ["matrix"],
    description: "matrix is a square grid (an array of rows). Return a new grid rotated 90 degrees clockwise.",
    tests: [
      { args: [[[1, 2], [3, 4]]], expected: [[3, 1], [4, 2]] },
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] },
      { args: [[[5]]], expected: [[5]] },
      { args: [[]], expected: [] },
    ],
  },
  {
    title: "Families of Letters", fn: "groupAnagrams", params: ["words"],
    description: "Group words that are anagrams of each other (same letters, any order). Keep words in their original order inside each group, and order the groups by where their first word appears.",
    tests: [
      { args: [["eat", "tea", "tan", "ate", "nat", "bat"]], expected: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]] },
      { args: [["ab", "ba", "abc"]], expected: [["ab", "ba"], ["abc"]] },
      { args: [[]], expected: [] },
      { args: [["a"]], expected: [["a"]] },
    ],
  },
  {
    title: "The Most Wanted", fn: "topKFrequent", params: ["nums", "k"],
    description: "Return the k values that appear most often, most frequent first. If two values appear equally often, put the smaller value first.",
    tests: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
      { args: [[4, 4, 5, 5, 6], 2], expected: [4, 5] },
      { args: [[1], 1], expected: [1] },
      { args: [[3, 3, 1, 1, 1, 2], 3], expected: [1, 3, 2] },
    ],
  },
  {
    title: "The Mirror Within", fn: "longestPalindrome", params: ["s"],
    description: "Return the longest run of consecutive characters in s that reads the same backwards. If there's a tie, return the one that starts first. Hint: expand outwards from each centre.",
    tests: [
      { args: ["babad"], expected: "bab" },
      { args: ["cbbd"], expected: "bb" },
      { args: ["a"], expected: "a" },
      { args: [""], expected: "" },
      { args: ["forgeeksskeegfor"], expected: "geeksskeeg" },
    ],
  },
  {
    title: "Leap of Faith", fn: "canJump", params: ["nums"],
    description: "You start at index 0. nums[i] is the furthest you can jump forward from position i. Return true if you can reach the last index.",
    tests: [
      { args: [[2, 3, 1, 1, 4]], expected: true },
      { args: [[3, 2, 1, 0, 4]], expected: false },
      { args: [[0]], expected: true },
      { args: [[1, 0, 1]], expected: false },
    ],
  },
  {
    title: "The Quiet Thief", fn: "rob", params: ["houses"],
    description: "Each house holds some gold, but you can't take from two houses next to each other. Return the most gold you can take. (Dynamic programming!)",
    tests: [
      { args: [[1, 2, 3, 1]], expected: 4 },
      { args: [[2, 7, 9, 3, 1]], expected: 12 },
      { args: [[]], expected: 0 },
      { args: [[5]], expected: 5 },
      { args: [[2, 1, 1, 2]], expected: 4 },
    ],
  },
  {
    title: "The Shapeshifter's Cost", fn: "editDistance", params: ["a", "b"],
    description: "Return the fewest single-character inserts, deletes or replacements needed to turn a into b.",
    tests: [
      { args: ["horse", "ros"], expected: 3 },
      { args: ["kitten", "sitting"], expected: 3 },
      { args: ["", ""], expected: 0 },
      { args: ["abc", ""], expected: 3 },
      { args: ["intention", "execution"], expected: 5 },
    ],
  },
  {
    title: "Ever Upward", fn: "lisLength", params: ["nums"],
    description: "Return the length of the longest strictly increasing subsequence: numbers picked in order (not necessarily next to each other), each bigger than the last.",
    tests: [
      { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
      { args: [[0, 1, 0, 3, 2, 3]], expected: 4 },
      { args: [[7, 7, 7]], expected: 1 },
      { args: [[]], expected: 0 },
    ],
  },
  {
    title: "Secret Messages", fn: "decodeWays", params: ["digits"],
    description: 'Letters are coded as numbers: A = 1, B = 2 ... Z = 26. Return how many ways the digit string can be decoded. "12" is AB or L, so 2. A part can\'t start with 0.',
    tests: [
      { args: ["12"], expected: 2 },
      { args: ["226"], expected: 3 },
      { args: ["06"], expected: 0 },
      { args: ["11106"], expected: 2 },
      { args: ["1"], expected: 1 },
    ],
  },
  {
    title: "Building Words", fn: "wordBreak", params: ["text", "words"],
    description: "Return true if text can be split into a sequence of one or more words from the list (words can be reused).",
    tests: [
      { args: ["codequest", ["code", "quest"]], expected: true },
      { args: ["catsandog", ["cats", "dog", "sand", "and", "cat"]], expected: false },
      { args: ["applepenapple", ["apple", "pen"]], expected: true },
      { args: ["", ["a"]], expected: true },
    ],
  },
  {
    title: "After the Storm", fn: "trapRain", params: ["heights"],
    description: "heights describes a row of walls, each 1 wide. Return how much rainwater gets trapped between them.",
    tests: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { args: [[]], expected: 0 },
      { args: [[3, 0, 3]], expected: 3 },
    ],
  },
];
