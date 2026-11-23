// challenges/bank.js — every challenge in the game.
//
// To add a challenge: copy one of the entries below, give it a new unique "slug",
// change the rest, and restart the server. It will be copied into the database automatically.
//
// Each challenge has:
//   slug        - a short unique id (never change it once used, your history points to it)
//   title       - shown on the page
//   difficulty  - "easy", "medium" or "hard"
//   fn          - the function name the player must write
//   params      - the function's parameter names (used to build the starter code)
//   description - the instructions (plain text)
//   tests       - list of { args: [...], expected: ... }
//                 The first 2 tests are shown to the player as examples; the rest stay hidden.

module.exports = [
  // ======================================================================
  // EASY  (Mondays, Tuesdays, Wednesdays)
  // ======================================================================
  {
    slug: "reverse-string",
    title: "Mirror Shield",
    difficulty: "easy",
    fn: "reverseString",
    params: ["text"],
    description: "Return the string written backwards.",
    tests: [
      { args: ["hello"], expected: "olleh" },
      { args: ["Code Quest"], expected: "tseuQ edoC" },
      { args: [""], expected: "" },
      { args: ["a"], expected: "a" },
      { args: ["racecar"], expected: "racecar" },
      { args: ["12345"], expected: "54321" },
    ],
  },
  {
    slug: "sum-array",
    title: "Counting the Treasure",
    difficulty: "easy",
    fn: "sumArray",
    params: ["numbers"],
    description: "Return the total of all numbers in the array. An empty array totals 0.",
    tests: [
      { args: [[1, 2, 3]], expected: 6 },
      { args: [[]], expected: 0 },
      { args: [[-5, 5, 10]], expected: 10 },
      { args: [[42]], expected: 42 },
      { args: [[0.5, 0.25]], expected: 0.75 },
    ],
  },
  {
    slug: "count-vowels",
    title: "Whispering Vowels",
    difficulty: "easy",
    fn: "countVowels",
    params: ["text"],
    description: "Return how many vowels (a, e, i, o, u) are in the text. Count both upper and lower case.",
    tests: [
      { args: ["hello"], expected: 2 },
      { args: ["SKY"], expected: 0 },
      { args: ["Ocarina"], expected: 4 },
      { args: [""], expected: 0 },
      { args: ["AEIOU aeiou"], expected: 10 },
      { args: ["rhythm"], expected: 0 },
    ],
  },
  {
    slug: "is-palindrome",
    title: "The Echo Chamber",
    difficulty: "easy",
    fn: "isPalindrome",
    params: ["text"],
    description:
      "Return true if the text reads the same forwards and backwards, otherwise false.\n" +
      "Ignore upper/lower case, and ignore everything that isn't a letter or a digit.\n" +
      "An empty string counts as a palindrome.",
    tests: [
      { args: ["racecar"], expected: true },
      { args: ["hello"], expected: false },
      { args: ["A man, a plan, a canal: Panama"], expected: true },
      { args: [""], expected: true },
      { args: ["No 'x' in Nixon"], expected: true },
      { args: ["ab"], expected: false },
      { args: ["12321"], expected: true },
    ],
  },
  {
    slug: "find-max",
    title: "The Tallest Tower",
    difficulty: "easy",
    fn: "findMax",
    params: ["numbers"],
    description: "Return the largest number in the array. If the array is empty, return null.",
    tests: [
      { args: [[3, 7, 2]], expected: 7 },
      { args: [[-10, -3, -20]], expected: -3 },
      { args: [[5]], expected: 5 },
      { args: [[]], expected: null },
      { args: [[1, 1, 1]], expected: 1 },
    ],
  },
  {
    slug: "fizzbuzz",
    title: "The Fizzing Potion",
    difficulty: "easy",
    fn: "fizzBuzz",
    params: ["n"],
    description:
      "Return an array of strings for the numbers 1 to n.\n" +
      'Multiples of 3 become "Fizz", multiples of 5 become "Buzz", multiples of both become "FizzBuzz".\n' +
      'Every other number becomes its own string, e.g. "7".',
    tests: [
      { args: [5], expected: ["1", "2", "Fizz", "4", "Buzz"] },
      { args: [1], expected: ["1"] },
      { args: [0], expected: [] },
      {
        args: [15],
        expected: ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"],
      },
    ],
  },
  {
    slug: "capitalize-words",
    title: "Royal Proclamation",
    difficulty: "easy",
    fn: "capitalizeWords",
    params: ["sentence"],
    description:
      "Words are separated by single spaces. Make the first letter of every word upper case.\n" +
      "Leave all other letters exactly as they are.",
    tests: [
      { args: ["hello world"], expected: "Hello World" },
      { args: ["a brave quest begins"], expected: "A Brave Quest Begins" },
      { args: [""], expected: "" },
      { args: ["already Capital"], expected: "Already Capital" },
      { args: ["x"], expected: "X" },
      { args: ["mIxEd case"], expected: "MIxEd Case" },
    ],
  },
  {
    slug: "count-char",
    title: "Gathering Seeds",
    difficulty: "easy",
    fn: "countChar",
    params: ["text", "char"],
    description: "Return how many times the single character char appears in text. Upper and lower case count as different.",
    tests: [
      { args: ["banana", "a"], expected: 3 },
      { args: ["banana", "z"], expected: 0 },
      { args: ["", "a"], expected: 0 },
      { args: ["AaAa", "a"], expected: 2 },
      { args: ["mississippi", "s"], expected: 4 },
    ],
  },
  {
    slug: "filter-evens",
    title: "Pairs of Boots",
    difficulty: "easy",
    fn: "filterEvens",
    params: ["numbers"],
    description: "Return a new array containing only the even numbers, in their original order.",
    tests: [
      { args: [[1, 2, 3, 4, 5, 6]], expected: [2, 4, 6] },
      { args: [[1, 3, 5]], expected: [] },
      { args: [[]], expected: [] },
      { args: [[0, -2, -3]], expected: [0, -2] },
      { args: [[10]], expected: [10] },
    ],
  },
  {
    slug: "factorial",
    title: "The Multiplying Spell",
    difficulty: "easy",
    fn: "factorial",
    params: ["n"],
    description:
      "Return n! (n factorial): 1 × 2 × 3 × ... × n.\n" +
      "By definition, 0! is 1. n will be a whole number from 0 to 15.",
    tests: [
      { args: [5], expected: 120 },
      { args: [0], expected: 1 },
      { args: [1], expected: 1 },
      { args: [3], expected: 6 },
      { args: [10], expected: 3628800 },
    ],
  },
  {
    slug: "unique",
    title: "No Duplicate Keys",
    difficulty: "easy",
    fn: "unique",
    params: ["items"],
    description: "Return a new array with duplicates removed. Keep the first time each value appears, in order.",
    tests: [
      { args: [[1, 2, 2, 3, 1]], expected: [1, 2, 3] },
      { args: [["a", "b", "a"]], expected: ["a", "b"] },
      { args: [[]], expected: [] },
      { args: [[5, 5, 5]], expected: [5] },
      { args: [[3, 1, 3, 2, 1]], expected: [3, 1, 2] },
    ],
  },
  {
    slug: "longest-word",
    title: "The Longest Scroll",
    difficulty: "easy",
    fn: "longestWord",
    params: ["sentence"],
    description:
      "Words are separated by single spaces (no punctuation). Return the longest word.\n" +
      "If several words tie for longest, return the first one.",
    tests: [
      { args: ["a bb ccc"], expected: "ccc" },
      { args: ["the quick brown fox"], expected: "quick" },
      { args: ["hello"], expected: "hello" },
      { args: ["one two six"], expected: "one" },
      { args: ["sword shield bow"], expected: "shield" },
    ],
  },
  {
    slug: "is-anagram",
    title: "Scrambled Runes",
    difficulty: "easy",
    fn: "isAnagram",
    params: ["a", "b"],
    description:
      "Return true if a and b use exactly the same letters the same number of times.\n" +
      "Ignore upper/lower case and ignore spaces.",
    tests: [
      { args: ["listen", "silent"], expected: true },
      { args: ["hello", "world"], expected: false },
      { args: ["Dormitory", "dirty room"], expected: true },
      { args: ["abc", "abcd"], expected: false },
      { args: ["", ""], expected: true },
      { args: ["aab", "abb"], expected: false },
    ],
  },

  // ======================================================================
  // MEDIUM  (Thursdays, Fridays)
  // ======================================================================
  {
    slug: "flatten",
    title: "Nested Chests",
    difficulty: "medium",
    fn: "flatten",
    params: ["items"],
    description:
      "The array may contain arrays, which may contain more arrays, as deep as you like.\n" +
      "Return one flat array of all the values, in order.",
    tests: [
      { args: [[1, [2, [3, [4]]], 5]], expected: [1, 2, 3, 4, 5] },
      { args: [[["a"], ["b", ["c"]]]], expected: ["a", "b", "c"] },
      { args: [[]], expected: [] },
      { args: [[[], [[]]]], expected: [] },
      { args: [[1, 2, 3]], expected: [1, 2, 3] },
    ],
  },
  {
    slug: "most-frequent",
    title: "Village Gossip",
    difficulty: "medium",
    fn: "mostFrequent",
    params: ["items"],
    description:
      "Return the value that appears most often in the array.\n" +
      "If there's a tie, return whichever of the tied values appears first in the array.\n" +
      "If the array is empty, return null.",
    tests: [
      { args: [[1, 3, 3, 2, 1, 3]], expected: 3 },
      { args: [["a", "b", "b", "a"]], expected: "a" },
      { args: [[7]], expected: 7 },
      { args: [[]], expected: null },
      { args: [[4, 5, 5, 4, 4]], expected: 4 },
    ],
  },
  {
    slug: "two-sum",
    title: "Twin Keys",
    difficulty: "medium",
    fn: "twoSum",
    params: ["numbers", "target"],
    description:
      "Find the two different positions i and j whose numbers add up to target.\n" +
      "Return them as [i, j] with i < j. There is always exactly one answer.",
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[1, 5, 9, -2], 7], expected: [2, 3] },
      { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
    ],
  },
  {
    slug: "balanced-brackets",
    title: "Sealed Doors",
    difficulty: "medium",
    fn: "isBalanced",
    params: ["text"],
    description:
      "Return true if every bracket ( [ { is closed by the matching ) ] } in the right order.\n" +
      "Ignore every character that isn't a bracket.",
    tests: [
      { args: ["([]{})"], expected: true },
      { args: ["(]"], expected: false },
      { args: ["()"], expected: true },
      { args: ["(()"], expected: false },
      { args: [""], expected: true },
      { args: ["{[()()]}"], expected: true },
      { args: [")("], expected: false },
      { args: ["a(b)c"], expected: true },
    ],
  },
  {
    slug: "chunk",
    title: "Packing the Satchels",
    difficulty: "medium",
    fn: "chunk",
    params: ["items", "size"],
    description:
      "Split the array into groups of length size. The last group may be shorter.\n" +
      "size is always at least 1.",
    tests: [
      { args: [[1, 2, 3, 4, 5], 2], expected: [[1, 2], [3, 4], [5]] },
      { args: [[1, 2, 3], 3], expected: [[1, 2, 3]] },
      { args: [[], 2], expected: [] },
      { args: [[1, 2, 3], 5], expected: [[1, 2, 3]] },
      { args: [["a", "b", "c", "d"], 1], expected: [["a"], ["b"], ["c"], ["d"]] },
    ],
  },
  {
    slug: "to-roman",
    title: "Ancient Numerals",
    difficulty: "medium",
    fn: "toRoman",
    params: ["n"],
    description:
      "Convert a whole number from 1 to 3999 into Roman numerals.\n" +
      "I=1, V=5, X=10, L=50, C=100, D=500, M=1000. Use the subtractive forms: IV=4, IX=9, XL=40, XC=90, CD=400, CM=900.",
    tests: [
      { args: [58], expected: "LVIII" },
      { args: [1994], expected: "MCMXCIV" },
      { args: [1], expected: "I" },
      { args: [4], expected: "IV" },
      { args: [9], expected: "IX" },
      { args: [40], expected: "XL" },
      { args: [3999], expected: "MMMCMXCIX" },
    ],
  },
  {
    slug: "compress",
    title: "The Shrinking Spell",
    difficulty: "medium",
    fn: "compress",
    params: ["text"],
    description:
      "Shorten runs of the same character: write the character followed by how many times it repeats.\n" +
      'If a character appears only once in a row, write just the character (no "1").\n' +
      "Upper and lower case count as different characters.",
    tests: [
      { args: ["aaabcc"], expected: "a3bc2" },
      { args: ["abc"], expected: "abc" },
      { args: [""], expected: "" },
      { args: ["zzzzzzzzzzzz"], expected: "z12" },
      { args: ["aabbaa"], expected: "a2b2a2" },
      { args: ["AAa"], expected: "A2a" },
    ],
  },
  {
    slug: "caesar",
    title: "The Secret Cipher",
    difficulty: "medium",
    fn: "caesar",
    params: ["text", "shift"],
    description:
      "Shift every letter forward through the alphabet by shift places, wrapping z back to a.\n" +
      "Keep upper case upper and lower case lower. Leave anything that isn't a letter unchanged.\n" +
      "shift can be negative (shift backwards) or bigger than 26.",
    tests: [
      { args: ["abc", 1], expected: "bcd" },
      { args: ["Hello, World!", 5], expected: "Mjqqt, Btwqi!" },
      { args: ["xyz", 3], expected: "abc" },
      { args: ["bcd", -1], expected: "abc" },
      { args: ["abc", 27], expected: "bcd" },
      { args: ["Zz", 1], expected: "Aa" },
      { args: ["", 10], expected: "" },
    ],
  },
  {
    slug: "word-count",
    title: "The Scribe's Tally",
    difficulty: "medium",
    fn: "wordCount",
    params: ["text"],
    description:
      "Return an object counting each word, e.g. { the: 2, cat: 1 }.\n" +
      "A word is a run of letters or digits; anything else separates words. Make every word lower case.",
    tests: [
      { args: ["the cat and the hat"], expected: { the: 2, cat: 1, and: 1, hat: 1 } },
      { args: ["Go, go, GO!"], expected: { go: 3 } },
      { args: [""], expected: {} },
      { args: ["one two three"], expected: { one: 1, two: 1, three: 1 } },
      { args: ["a-b a"], expected: { a: 2, b: 1 } },
    ],
  },

  // ======================================================================
  // HARD  (Saturdays, Sundays)
  // ======================================================================
  {
    slug: "longest-unique-substring",
    title: "The Unbroken Path",
    difficulty: "hard",
    fn: "longestUniqueSubstring",
    params: ["text"],
    description: "Return the length of the longest run of consecutive characters in which no character repeats.",
    tests: [
      { args: ["abcabcbb"], expected: 3 },
      { args: ["bbbbb"], expected: 1 },
      { args: ["pwwkew"], expected: 3 },
      { args: [""], expected: 0 },
      { args: ["abcdef"], expected: 6 },
      { args: ["dvdf"], expected: 3 },
      { args: ["abba"], expected: 2 },
    ],
  },
  {
    slug: "spiral",
    title: "The Spiral Staircase",
    difficulty: "hard",
    fn: "spiral",
    params: ["grid"],
    description:
      "grid is an array of rows (all rows the same length). Walk it in a clockwise spiral, starting at the\n" +
      "top-left and heading right, and return every value in the order you visit it.",
    tests: [
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
      { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
      { args: [[]], expected: [] },
      { args: [[[1]]], expected: [1] },
      { args: [[[1], [2], [3]]], expected: [1, 2, 3] },
      { args: [[[1, 2], [3, 4]]], expected: [1, 2, 4, 3] },
    ],
  },
  {
    slug: "merge-intervals",
    title: "Overlapping Patrols",
    difficulty: "hard",
    fn: "mergeIntervals",
    params: ["intervals"],
    description:
      "Each interval is [start, end]. Merge any that overlap or touch (e.g. [1,4] and [4,5] become [1,5]).\n" +
      "The input may be in any order. Return the merged intervals sorted by start.",
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[]], expected: [] },
      { args: [[[5, 7], [1, 2]]], expected: [[1, 2], [5, 7]] },
      { args: [[[1, 10], [2, 3], [4, 5]]], expected: [[1, 10]] },
      { args: [[[3, 5]]], expected: [[3, 5]] },
    ],
  },
  {
    slug: "permutations",
    title: "Every Possible Door",
    difficulty: "hard",
    fn: "permutations",
    params: ["text"],
    description:
      "Return every different way to arrange the characters of text, with no duplicates,\n" +
      'sorted alphabetically. The empty string has one arrangement: [""].',
    tests: [
      { args: ["abc"], expected: ["abc", "acb", "bac", "bca", "cab", "cba"] },
      { args: ["aab"], expected: ["aab", "aba", "baa"] },
      { args: ["a"], expected: ["a"] },
      { args: [""], expected: [""] },
      { args: ["ba"], expected: ["ab", "ba"] },
    ],
  },
  {
    slug: "calculate",
    title: "The Arithmancer's Riddle",
    difficulty: "hard",
    fn: "calculate",
    params: ["expression"],
    description:
      "Work out the value of a maths expression given as a string. It contains whole numbers,\n" +
      "+ - * /, parentheses and spaces. * and / happen before + and -.\n" +
      "Division rounds toward zero (8 / 3 is 2). There's no unary minus (no \"-5\").\n" +
      "Don't use eval() or new Function() - that's the one forbidden spell!",
    tests: [
      { args: ["2 + 3 * 4"], expected: 14 },
      { args: ["(2 + 3) * 4"], expected: 20 },
      { args: ["1 + 2"], expected: 3 },
      { args: ["10 / 2 - 3"], expected: 2 },
      { args: ["2 * (3 + (4 - 1)) / 3"], expected: 4 },
      { args: ["42"], expected: 42 },
      { args: ["7 - 10"], expected: -3 },
      { args: ["8 / 3"], expected: 2 },
      { args: ["100 - 2 * 3 * 4"], expected: 76 },
    ],
  },
  {
    slug: "number-to-words",
    title: "The Herald's Count",
    difficulty: "hard",
    fn: "numberToWords",
    params: ["n"],
    description:
      "Write a whole number from 0 to 999999 in English words, all lower case.\n" +
      'Use hyphens for 21-99 (e.g. "twenty-one"), single spaces elsewhere, and no "and".',
    tests: [
      { args: [123], expected: "one hundred twenty-three" },
      { args: [50005], expected: "fifty thousand five" },
      { args: [0], expected: "zero" },
      { args: [7], expected: "seven" },
      { args: [13], expected: "thirteen" },
      { args: [21], expected: "twenty-one" },
      { args: [100], expected: "one hundred" },
      { args: [1000], expected: "one thousand" },
      { args: [1010], expected: "one thousand ten" },
      { args: [999999], expected: "nine hundred ninety-nine thousand nine hundred ninety-nine" },
    ],
  },
  {
    slug: "min-coins",
    title: "The Merchant's Change",
    difficulty: "hard",
    fn: "minCoins",
    params: ["coins", "amount"],
    description:
      "coins lists the coin values you have (unlimited of each). Return the fewest coins that add up\n" +
      "exactly to amount, or -1 if it can't be done. Careful: always grabbing the biggest coin doesn't always work!",
    tests: [
      { args: [[1, 2, 5], 11], expected: 3 },
      { args: [[2], 3], expected: -1 },
      { args: [[1], 0], expected: 0 },
      { args: [[1, 3, 4], 6], expected: 2 },
      { args: [[5, 10], 3], expected: -1 },
      { args: [[1, 5, 10, 25], 63], expected: 6 },
    ],
  },
  {
    slug: "count-islands",
    title: "Charting the Archipelago",
    difficulty: "hard",
    fn: "countIslands",
    params: ["grid"],
    description:
      "grid is an array of rows of 1s (land) and 0s (water). Land squares that touch up, down, left\n" +
      "or right are part of the same island (diagonals don't count). Return the number of islands.",
    tests: [
      { args: [[[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]]], expected: 2 },
      { args: [[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], expected: 5 },
      { args: [[]], expected: 0 },
      { args: [[[0, 0], [0, 0]]], expected: 0 },
      { args: [[[1]]], expected: 1 },
      { args: [[[1, 1, 1], [0, 1, 0], [1, 1, 1]]], expected: 1 },
    ],
  },
];
