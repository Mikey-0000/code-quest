// Hints and model solutions for the daily quests (challenges/bank.js), keyed by slug.
// Each has 3 hints (a nudge, then the approach, then nearly pseudocode), a clean model
// solution, a short explanation and its Big-O. test/solutions.test.js runs every solution
// against its question's tests.

module.exports = {
  "reverse-string": {
    hints: ["Strings can be turned into arrays of characters.", "Arrays have a built-in reverse() method.", 'split(""), then reverse(), then join("") back into a string.'],
    solution: `function reverseString(text) {
  return text.split("").reverse().join("");
}`,
    explanation: "Split the string into characters, reverse that array, and join it back together. A loop running from the last index down to 0 works too.",
    complexity: "O(n) time, O(n) space",
  },
  "sum-array": {
    hints: ["Start a running total at 0.", "Visit every number and add it to the total.", "reduce((sum, n) => sum + n, 0) does exactly this in one line."],
    solution: `function sumArray(numbers) {
  let total = 0;
  for (const n of numbers) total += n;
  return total;
}`,
    explanation: "A running total that starts at 0 also handles the empty array for free.",
    complexity: "O(n) time, O(1) space",
  },
  "count-vowels": {
    hints: ["Look at one character at a time.", "Lower-case each character so 'A' and 'a' count the same.", 'Check "aeiou".includes(ch) and add 1 to a counter.'],
    solution: `function countVowels(text) {
  let count = 0;
  for (const ch of text.toLowerCase()) {
    if ("aeiou".includes(ch)) count++;
  }
  return count;
}`,
    explanation: "Lower-casing once at the start means a single check covers both cases.",
    complexity: "O(n) time, O(1) space",
  },
  "is-palindrome": {
    hints: ["First throw away everything that isn't a letter or digit.", "Lower-case it so case doesn't matter.", "Compare the cleaned string with its reverse."],
    solution: `function isPalindrome(text) {
  const clean = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  return clean === clean.split("").reverse().join("");
}`,
    explanation: "The regular expression /[^a-z0-9]/g matches anything that's NOT a letter or digit, and replace removes it. Two pointers walking inward would avoid building the reversed copy.",
    complexity: "O(n) time, O(n) space",
  },
  "find-max": {
    hints: ["Deal with the empty array first.", "Don't start from 0: every number might be negative.", "Start with the first item, and replace it whenever you find something bigger."],
    solution: `function findMax(numbers) {
  if (numbers.length === 0) return null;
  let max = numbers[0];
  for (const n of numbers) {
    if (n > max) max = n;
  }
  return max;
}`,
    explanation: "Starting from numbers[0] guarantees the answer is one of the real values. Math.max(...numbers) also works for small arrays.",
    complexity: "O(n) time, O(1) space",
  },
  fizzbuzz: {
    hints: ["Loop from 1 to n and build an array.", "Check 'divisible by both' FIRST, or it will never be reached.", "A number divisible by 3 and 5 is divisible by 15. Use String(i) for the plain numbers."],
    solution: `function fizzBuzz(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out.push("FizzBuzz");
    else if (i % 3 === 0) out.push("Fizz");
    else if (i % 5 === 0) out.push("Buzz");
    else out.push(String(i));
  }
  return out;
}`,
    explanation: "Order matters in an if / else if chain: the most specific case (15) must come first.",
    complexity: "O(n) time",
  },
  "capitalize-words": {
    hints: ["Split the sentence into words on spaces.", "For each word: its first letter upper-cased, plus the rest unchanged.", 'word[0].toUpperCase() + word.slice(1), then join(" ").'],
    solution: `function capitalizeWords(sentence) {
  return sentence
    .split(" ")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}`,
    explanation: "The check for an empty word protects the empty-string case, where word[0] would be undefined.",
    complexity: "O(n) time",
  },
  "count-char": {
    hints: ["Visit each character of the text.", "Compare it with char using ===.", "Add 1 to a counter for every match."],
    solution: `function countChar(text, char) {
  let count = 0;
  for (const ch of text) {
    if (ch === char) count++;
  }
  return count;
}`,
    explanation: "=== is case-sensitive, which is exactly what the task wants.",
    complexity: "O(n) time, O(1) space",
  },
  "filter-evens": {
    hints: ["Arrays have a method that keeps only some items.", "A number is even when n % 2 === 0.", "numbers.filter((n) => n % 2 === 0)"],
    solution: `function filterEvens(numbers) {
  return numbers.filter((n) => n % 2 === 0);
}`,
    explanation: "filter keeps the items for which the function returns true, in their original order. Note that -2 % 2 is -0, which still === 0.",
    complexity: "O(n) time",
  },
  factorial: {
    hints: ["n! = 1 × 2 × 3 × … × n.", "Start from 1, not 0, or everything becomes 0.", "Loop i from 2 to n, multiplying a result that starts at 1."],
    solution: `function factorial(n) {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}`,
    explanation: "Starting at 1 makes 0! and 1! come out as 1 automatically. The recursive version is factorial(n) = n * factorial(n - 1).",
    complexity: "O(n) time, O(1) space",
  },
  unique: {
    hints: ["You need to remember what you've already seen.", "A Set only keeps one copy of each value.", "[...new Set(items)] keeps the first appearance of each, in order."],
    solution: `function unique(items) {
  return [...new Set(items)];
}`,
    explanation: "A Set ignores duplicates and remembers insertion order. Spreading it back into an array gives the answer.",
    complexity: "O(n) time, O(n) space",
  },
  "longest-word": {
    hints: ['Split the sentence into words with split(" ").', "Keep track of the best word so far.", "Only replace it when a word is strictly LONGER (> not >=), so the first one wins ties."],
    solution: `function longestWord(sentence) {
  let best = "";
  for (const word of sentence.split(" ")) {
    if (word.length > best.length) best = word;
  }
  return best;
}`,
    explanation: "Using > rather than >= is what makes the first of equally long words win.",
    complexity: "O(n) time",
  },
  "is-anagram": {
    hints: ["Make both strings comparable: lower case, no spaces.", "Two anagrams have the same letters, just in a different order.", "Sort the letters of each and compare the sorted strings."],
    solution: `function isAnagram(a, b) {
  const key = (s) => s.toLowerCase().replace(/ /g, "").split("").sort().join("");
  return key(a) === key(b);
}`,
    explanation: "Sorting puts any arrangement of the same letters into the same order. Counting letters with an object is O(n) instead of O(n log n).",
    complexity: "O(n log n) time",
  },
  flatten: {
    hints: ["Some items are arrays, and they can contain more arrays.", "When you meet an array, flatten IT first (recursion!).", "for each item: if Array.isArray(item), push(...flatten(item)), else push(item)."],
    solution: `function flatten(items) {
  const out = [];
  for (const item of items) {
    if (Array.isArray(item)) out.push(...flatten(item));
    else out.push(item);
  }
  return out;
}`,
    explanation: "Recursion handles any depth: each nested array is flattened by the same function. The built-in items.flat(Infinity) does the same.",
    complexity: "O(n) time, where n is the total number of values",
  },
  "most-frequent": {
    hints: ["First count how often each value appears.", "Use a Map from value to count.", "Then walk the ORIGINAL array in order, keeping the value with the strictly highest count."],
    solution: `function mostFrequent(items) {
  const counts = new Map();
  for (const x of items) counts.set(x, (counts.get(x) || 0) + 1);
  let best = null;
  let bestCount = 0;
  for (const x of items) {
    if (counts.get(x) > bestCount) {
      best = x;
      bestCount = counts.get(x);
    }
  }
  return best;
}`,
    explanation: "Two passes: count, then choose. Choosing in the original order with > breaks ties in favour of whichever appeared first.",
    complexity: "O(n) time, O(n) space",
  },
  "two-sum": {
    hints: ["For each number, which partner would it need?", "need = target - numbers[i]. Have you seen it before?", "Keep a Map from value to index as you go. If need is in it, you've found the pair."],
    solution: `function twoSum(numbers, target) {
  const seen = new Map(); // value -> index
  for (let i = 0; i < numbers.length; i++) {
    const need = target - numbers[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(numbers[i], i);
  }
}`,
    explanation: "The Map remembers everything already passed, so each number checks for its partner in O(1). That beats checking every pair, which is O(n²).",
    complexity: "O(n) time, O(n) space",
  },
  "balanced-brackets": {
    hints: ["The most recent opening bracket must be closed first.", "'Most recent first' means a stack.", "Push openers. For a closer, pop and check that it matches. At the end the stack must be empty."],
    solution: `function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of text) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (pairs[ch]) {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}`,
    explanation: "Popping from an empty stack gives undefined, which never matches, so a closer with no opener is caught too.",
    complexity: "O(n) time, O(n) space",
  },
  chunk: {
    hints: ["Jump through the array size steps at a time.", "slice(start, end) copies part of an array.", "for (let i = 0; i < items.length; i += size) push items.slice(i, i + size)."],
    solution: `function chunk(items, size) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}`,
    explanation: "slice stops at the end of the array by itself, so the last, shorter group needs no special case.",
    complexity: "O(n) time",
  },
  "to-roman": {
    hints: ["Work from the biggest symbol down.", "Include the subtractive pairs (900 'CM', 400 'CD' …) as symbols too.", "While n >= value, add the symbol and subtract the value."],
    solution: `function toRoman(n) {
  const table = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let out = "";
  for (const [value, symbol] of table) {
    while (n >= value) {
      out += symbol;
      n -= value;
    }
  }
  return out;
}`,
    explanation: "A greedy approach works here because the table includes the subtractive forms. It's always right to take the biggest symbol that fits.",
    complexity: "O(1): the answer is never longer than 15 characters",
  },
  compress: {
    hints: ["Walk the string and count how long each run of the same character is.", "When the character changes (or the string ends), write out the run.", "Write the character, then the count only if it's more than 1."],
    solution: `function compress(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    let j = i;
    while (j < text.length && text[j] === text[i]) j++;
    const run = j - i;
    out += text[i] + (run > 1 ? run : "");
    i = j;
  }
  return out;
}`,
    explanation: "Index j races ahead to the end of each run. The run's length is simply j - i.",
    complexity: "O(n) time",
  },
  caesar: {
    hints: ["Only letters move. Everything else stays.", "Turn a letter into 0-25 with charCodeAt(0) - 65 (upper) or - 97 (lower).", "Shift, wrap with ((x % 26) + 26) % 26 so negatives work, and convert back with String.fromCharCode."],
    solution: `function caesar(text, shift) {
  return text.replace(/[a-z]/gi, (ch) => {
    const base = ch <= "Z" ? 65 : 97; // "A" or "a"
    const index = ch.charCodeAt(0) - base;
    const moved = (((index + shift) % 26) + 26) % 26;
    return String.fromCharCode(base + moved);
  });
}`,
    explanation: "In JavaScript, % keeps the sign, so -1 % 26 is -1. Adding 26 and taking % 26 again always gives 0-25.",
    complexity: "O(n) time",
  },
  "word-count": {
    hints: ["Lower-case first.", "A regular expression can find every run of letters and digits: /[a-z0-9]+/g.", "Count each match in an object: counts[w] = (counts[w] || 0) + 1."],
    solution: `function wordCount(text) {
  const counts = {};
  const words = text.toLowerCase().match(/[a-z0-9]+/g) || [];
  for (const w of words) counts[w] = (counts[w] || 0) + 1;
  return counts;
}`,
    explanation: "match returns null when there are no matches, so || [] covers the empty string.",
    complexity: "O(n) time",
  },
  "longest-unique-substring": {
    hints: ["Think of a window [start, i] that never contains a repeat.", "When character i was already seen inside the window, move start just past that earlier position.", "Remember each character's last index in a Map. The answer is the biggest i - start + 1."],
    solution: `function longestUniqueSubstring(text) {
  const last = new Map();
  let start = 0;
  let best = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (last.has(ch) && last.get(ch) >= start) start = last.get(ch) + 1;
    last.set(ch, i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}`,
    explanation: "This is the sliding-window pattern. Each character enters the window once, and start only moves forward, so it's linear. The >= start check matters for cases like 'abba'.",
    complexity: "O(n) time, O(k) space for k different characters",
  },
  spiral: {
    hints: ["Keep four walls: top, bottom, left and right.", "Go right along the top, down the right side, left along the bottom, then up the left side.", "After each side, move that wall inward, and stop when the walls cross."],
    solution: `function spiral(grid) {
  const out = [];
  if (grid.length === 0) return out;
  let top = 0, bottom = grid.length - 1, left = 0, right = grid[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(grid[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(grid[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) out.push(grid[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) out.push(grid[r][left]);
      left++;
    }
  }
  return out;
}`,
    explanation: "The two if checks stop single rows or columns from being visited twice.",
    complexity: "O(rows × cols) time",
  },
  "merge-intervals": {
    hints: ["Sorting by start makes overlapping intervals sit next to each other.", "Walk through them, keeping a list of merged intervals.", "If the next start is <= the last merged end, stretch that end. Otherwise start a new interval."],
    solution: `function mergeIntervals(intervals) {
  const sorted = intervals.map((x) => [...x]).sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}`,
    explanation: "Copying each interval first means the input isn't changed. Math.max handles an interval that sits completely inside another.",
    complexity: "O(n log n) time for the sort",
  },
  permutations: {
    hints: ["Build each arrangement one character at a time.", "Pick any unused character, add it, and recurse on the rest (backtracking).", "Collect the results in a Set to drop duplicates, then sort."],
    solution: `function permutations(text) {
  const found = new Set();
  function build(prefix, rest) {
    if (rest === "") {
      found.add(prefix);
      return;
    }
    for (let i = 0; i < rest.length; i++) {
      build(prefix + rest[i], rest.slice(0, i) + rest.slice(i + 1));
    }
  }
  build("", text);
  return [...found].sort();
}`,
    explanation: "A text of length n has n! arrangements, so this can only ever be fast for short inputs. The Set removes the repeats caused by letters that appear more than once.",
    complexity: "O(n × n!) time",
  },
  calculate: {
    hints: ["First split the string into tokens: numbers and symbols.", "Handle precedence with layers: an expression is terms joined by + or -, and a term is factors joined by * or /.", "A factor is a number, or ( expression ). Write one function per layer, each calling the next (recursive descent)."],
    solution: `function calculate(expression) {
  const tokens = expression.match(/\\d+|[-+*/()]/g);
  let i = 0;

  function parseExpression() { // terms joined by + and -
    let value = parseTerm();
    while (tokens[i] === "+" || tokens[i] === "-") {
      const op = tokens[i++];
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }
  function parseTerm() { // factors joined by * and /
    let value = parseFactor();
    while (tokens[i] === "*" || tokens[i] === "/") {
      const op = tokens[i++];
      const right = parseFactor();
      value = op === "*" ? value * right : Math.trunc(value / right);
    }
    return value;
  }
  function parseFactor() { // a number, or ( expression )
    if (tokens[i] === "(") {
      i++; // skip "("
      const value = parseExpression();
      i++; // skip ")"
      return value;
    }
    return Number(tokens[i++]);
  }

  return parseExpression();
}`,
    explanation: "Each layer only handles its own operators and asks the layer below for its operands, which gives * and / priority over + and - automatically. This is how real compilers parse maths.",
    complexity: "O(n) time",
  },
  "number-to-words": {
    hints: ["Split the number into thousands and the rest, and say each with the same helper.", "Write a helper for 0-999: hundreds, then the last two digits.", "Under 20 are special words. Tens from 20 to 90, plus a hyphen and the ones."],
    solution: `function numberToWords(n) {
  const ones = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

  function under100(x) {
    if (x < 20) return ones[x];
    return tens[Math.floor(x / 10)] + (x % 10 ? "-" + ones[x % 10] : "");
  }
  function under1000(x) {
    const parts = [];
    if (x >= 100) parts.push(ones[Math.floor(x / 100)] + " hundred");
    if (x % 100) parts.push(under100(x % 100));
    return parts.join(" ");
  }

  if (n === 0) return "zero";
  const parts = [];
  if (n >= 1000) parts.push(under1000(Math.floor(n / 1000)) + " thousand");
  if (n % 1000) parts.push(under1000(n % 1000));
  return parts.join(" ");
}`,
    explanation: "Breaking the problem into 'under 100' and 'under 1000' helpers means the thousands reuse exactly the same code.",
    complexity: "O(1)",
  },
  "min-coins": {
    hints: ["Greedy (biggest coin first) fails for coins like [1, 3, 4].", "Work out the best answer for every amount from 0 up to the target.", "best[x] = smallest best[x - coin] + 1 over all coins. Start with best[0] = 0 and everything else Infinity."],
    solution: `function minCoins(coins, amount) {
  const best = Array(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let x = 1; x <= amount; x++) {
    for (const coin of coins) {
      if (coin <= x) best[x] = Math.min(best[x], best[x - coin] + 1);
    }
  }
  return best[amount] === Infinity ? -1 : best[amount];
}`,
    explanation: "This is dynamic programming. Each amount's answer is built from smaller amounts that were already solved, so nothing is worked out twice.",
    complexity: "O(amount × coins) time, O(amount) space",
  },
  "count-islands": {
    hints: ["Scan every square. Each unvisited land square starts a new island.", "When you find one, 'sink' its whole island so you don't count it again.", "Sinking is a flood fill: mark the square, then recurse up, down, left and right (depth-first search)."],
    solution: `function countIslands(grid) {
  const seen = grid.map((row) => row.map(() => false));
  function sink(r, c) {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[r].length) return;
    if (seen[r][c] || grid[r][c] !== 1) return;
    seen[r][c] = true;
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
  }
  let islands = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === 1 && !seen[r][c]) {
        islands++;
        sink(r, c);
      }
    }
  }
  return islands;
}`,
    explanation: "Every square is visited a constant number of times. The same flood fill colours regions in paint programs.",
    complexity: "O(rows × cols) time",
  },
};
