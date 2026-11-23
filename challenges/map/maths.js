// Numeral Peaks: the maths that turns up in programming.
// Same format as challenges/bank.js; the first 2 tests are shown as examples.

module.exports = [
  {
    title: "The Indivisible", fn: "isPrime", params: ["n"],
    description: "Return true if n is a prime number: a whole number greater than 1 whose only divisors are 1 and itself.",
    tests: [
      { args: [7], expected: true },
      { args: [9], expected: false },
      { args: [1], expected: false },
      { args: [2], expected: true },
      { args: [97], expected: true },
      { args: [0], expected: false },
    ],
  },
  {
    title: "Greatest Common Divisor", fn: "gcd", params: ["a", "b"],
    description: "Return the largest whole number that divides both a and b (both positive). Hint: Euclid's algorithm.",
    tests: [
      { args: [12, 18], expected: 6 },
      { args: [7, 13], expected: 1 },
      { args: [100, 10], expected: 10 },
      { args: [21, 6], expected: 3 },
    ],
  },
  {
    title: "Least Common Multiple", fn: "lcm", params: ["a", "b"],
    description: "Return the smallest positive number that both a and b divide into. Hint: lcm(a, b) = a * b / gcd(a, b).",
    tests: [
      { args: [4, 6], expected: 12 },
      { args: [3, 5], expected: 15 },
      { args: [7, 7], expected: 7 },
      { args: [12, 18], expected: 36 },
    ],
  },
  {
    title: "The Golden Spiral", fn: "fibonacci", params: ["n"],
    description: "Return the nth Fibonacci number, where fibonacci(0) = 0, fibonacci(1) = 1, and each later one is the sum of the two before.",
    tests: [
      { args: [10], expected: 55 },
      { args: [0], expected: 0 },
      { args: [1], expected: 1 },
      { args: [2], expected: 1 },
      { args: [20], expected: 6765 },
    ],
  },
  {
    title: "Raised to Power", fn: "power", params: ["base", "exp"],
    description: "Return base multiplied by itself exp times (exp is a whole number, 0 or more). Try it with a loop instead of ** or Math.pow.",
    tests: [
      { args: [2, 10], expected: 1024 },
      { args: [5, 0], expected: 1 },
      { args: [3, 3], expected: 27 },
      { args: [-2, 3], expected: -8 },
      { args: [10, 1], expected: 10 },
    ],
  },
  {
    title: "Perfect Squares", fn: "isPerfectSquare", params: ["n"],
    description: "Return true if n (0 or more) is a whole number squared, like 16 = 4 x 4.",
    tests: [
      { args: [16], expected: true },
      { args: [15], expected: false },
      { args: [0], expected: true },
      { args: [1], expected: true },
      { args: [144], expected: true },
      { args: [200], expected: false },
    ],
  },
  {
    title: "Digital Root", fn: "digitalRoot", params: ["n"],
    description: "Add up the digits of n. If the result has more than one digit, add those up too, and keep going until one digit is left: 942 -> 15 -> 6.",
    tests: [
      { args: [942], expected: 6 },
      { args: [0], expected: 0 },
      { args: [9], expected: 9 },
      { args: [99999], expected: 9 },
      { args: [123], expected: 6 },
    ],
  },
  {
    title: "Threes and Fives", fn: "sumOfMultiples", params: ["limit"],
    description: "Return the sum of all the whole numbers below limit that are multiples of 3 or 5. Below 10: 3 + 5 + 6 + 9 = 23.",
    tests: [
      { args: [10], expected: 23 },
      { args: [16], expected: 60 },
      { args: [1], expected: 0 },
      { args: [100], expected: 2318 },
    ],
  },
  {
    title: "Breaking It Down", fn: "primeFactors", params: ["n"],
    description: "n is 2 or more. Return its prime factors from smallest to largest, repeating them as needed: 12 -> [2, 2, 3].",
    tests: [
      { args: [12], expected: [2, 2, 3] },
      { args: [13], expected: [13] },
      { args: [100], expected: [2, 2, 5, 5] },
      { args: [2], expected: [2] },
      { args: [84], expected: [2, 2, 3, 7] },
    ],
  },
  {
    title: "Speaking Binary", fn: "toBinary", params: ["n"],
    description: "Return n (0 or more) written in binary as a string. Try it by repeatedly dividing by 2 instead of using toString(2).",
    tests: [
      { args: [5], expected: "101" },
      { args: [8], expected: "1000" },
      { args: [0], expected: "0" },
      { args: [255], expected: "11111111" },
    ],
  },
  {
    title: "Reading Binary", fn: "fromBinary", params: ["bits"],
    description: 'bits is a string of 0s and 1s. Return the number it represents: "101" -> 5.',
    tests: [
      { args: ["101"], expected: 5 },
      { args: ["1111"], expected: 15 },
      { args: ["0"], expected: 0 },
      { args: ["100000"], expected: 32 },
    ],
  },
  {
    title: "Powers of Two", fn: "isPowerOfTwo", params: ["n"],
    description: "Return true if n is 1, 2, 4, 8, 16 ... (2 multiplied by itself some number of times).",
    tests: [
      { args: [8], expected: true },
      { args: [6], expected: false },
      { args: [1], expected: true },
      { args: [0], expected: false },
      { args: [1024], expected: true },
      { args: [-4], expected: false },
    ],
  },
  {
    title: "Triangle Numbers", fn: "triangleNumber", params: ["n"],
    description: "Return 1 + 2 + 3 + ... + n. (Can you do it without a loop? There's a formula.)",
    tests: [
      { args: [4], expected: 10 },
      { args: [100], expected: 5050 },
      { args: [1], expected: 1 },
      { args: [0], expected: 0 },
    ],
  },
  {
    title: "The Hailstone Path", fn: "collatzSteps", params: ["n"],
    description: "Starting from n (1 or more): if it's even, halve it; if it's odd, triple it and add 1. Return how many steps it takes to reach 1.",
    tests: [
      { args: [6], expected: 8 },
      { args: [1], expected: 0 },
      { args: [2], expected: 1 },
      { args: [7], expected: 16 },
      { args: [27], expected: 111 },
    ],
  },
  {
    title: "Counting Divisors", fn: "countDivisors", params: ["n"],
    description: "Return how many whole numbers divide n (1 or more) exactly. 12 has 6: 1, 2, 3, 4, 6, 12.",
    tests: [
      { args: [12], expected: 6 },
      { args: [7], expected: 2 },
      { args: [1], expected: 1 },
      { args: [36], expected: 9 },
    ],
  },
  {
    title: "Self-Powered Numbers", fn: "isArmstrong", params: ["n"],
    description: "A number is an Armstrong number if the sum of its digits, each raised to the power of how many digits it has, equals the number. 153 = 1^3 + 5^3 + 3^3. Return true or false.",
    tests: [
      { args: [153], expected: true },
      { args: [123], expected: false },
      { args: [370], expected: true },
      { args: [9474], expected: true },
      { args: [5], expected: true },
      { args: [10], expected: false },
    ],
  },
  {
    title: "The Median", fn: "median", params: ["numbers"],
    description: "Return the middle value once the numbers are sorted. If there's an even count, return the average of the two middle values. The array is never empty.",
    tests: [
      { args: [[3, 1, 2]], expected: 2 },
      { args: [[4, 1, 3, 2]], expected: 2.5 },
      { args: [[5]], expected: 5 },
      { args: [[7, 7, 1, 9]], expected: 7 },
    ],
  },
  {
    title: "As the Crow Flies", fn: "distance", params: ["x1", "y1", "x2", "y2"],
    description: "Return the straight-line distance between the points (x1, y1) and (x2, y2), rounded to 2 decimal places. Hint: Pythagoras.",
    tests: [
      { args: [0, 0, 3, 4], expected: 5 },
      { args: [0, 0, 1, 1], expected: 1.41 },
      { args: [1, 1, 1, 1], expected: 0 },
      { args: [-1, -1, 2, 3], expected: 5 },
    ],
  },
  {
    title: "Zeros at the End", fn: "trailingZeros", params: ["n"],
    description: "Return how many zeros are at the end of n! (n factorial). Don't calculate n! itself: it gets huge. Count the factors of 5 instead.",
    tests: [
      { args: [5], expected: 1 },
      { args: [10], expected: 2 },
      { args: [3], expected: 0 },
      { args: [25], expected: 6 },
      { args: [100], expected: 24 },
    ],
  },
  {
    title: "Pascal's Triangle", fn: "pascalRow", params: ["n"],
    description: "Return row n of Pascal's triangle (row 0 is [1]). Each number is the sum of the two above it.",
    tests: [
      { args: [4], expected: [1, 4, 6, 4, 1] },
      { args: [1], expected: [1, 1] },
      { args: [0], expected: [1] },
      { args: [6], expected: [1, 6, 15, 20, 15, 6, 1] },
    ],
  },
  {
    title: "Leap Years", fn: "isLeapYear", params: ["year"],
    description: "A year is a leap year if it divides by 4, except years that divide by 100, unless they also divide by 400.",
    tests: [
      { args: [2024], expected: true },
      { args: [1900], expected: false },
      { args: [2023], expected: false },
      { args: [2000], expected: true },
      { args: [2100], expected: false },
    ],
  },
  {
    title: "Any Base You Like", fn: "toBase", params: ["n", "base"],
    description: 'Write n (0 or more) in the given base (2 to 16) as a string. Use lower-case letters for digits above 9: 255 in base 16 is "ff".',
    tests: [
      { args: [255, 16], expected: "ff" },
      { args: [10, 2], expected: "1010" },
      { args: [0, 7], expected: "0" },
      { args: [64, 8], expected: "100" },
      { args: [123, 10], expected: "123" },
    ],
  },
  {
    title: "Clock Arithmetic", fn: "modPow", params: ["base", "exp", "mod"],
    description: "Return (base ^ exp) % mod without ever calculating the huge base ^ exp. Keep taking the remainder as you multiply.",
    tests: [
      { args: [2, 10, 1000], expected: 24 },
      { args: [4, 13, 497], expected: 445 },
      { args: [3, 0, 7], expected: 1 },
      { args: [5, 3, 13], expected: 8 },
      { args: [10, 9, 7], expected: 6 },
    ],
  },
  {
    title: "The Sieve", fn: "primesUpTo", params: ["n"],
    description: "Return every prime number from 2 up to and including n, in order. Try the Sieve of Eratosthenes.",
    tests: [
      { args: [10], expected: [2, 3, 5, 7] },
      { args: [30], expected: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29] },
      { args: [1], expected: [] },
      { args: [2], expected: [2] },
    ],
  },
  {
    title: "Choosing a Party", fn: "choose", params: ["n", "r"],
    description: "Return how many ways there are to choose r items from n, ignoring order (\"n choose r\"). If r is bigger than n, return 0.",
    tests: [
      { args: [5, 2], expected: 10 },
      { args: [10, 3], expected: 120 },
      { args: [10, 0], expected: 1 },
      { args: [6, 6], expected: 1 },
      { args: [20, 10], expected: 184756 },
      { args: [3, 5], expected: 0 },
    ],
  },
];
