// content/spells.js — ready-made examples for the Spellbook playground.

module.exports = [
  {
    name: "Hello, Realm",
    code: `// console.log prints to the scroll on the right.
const hero = "Adventurer";
console.log("Hello, " + hero + "!");
console.log(\`Template literals work too: 2 + 2 = \${2 + 2}\`);`,
  },
  {
    name: "Tower of Stars",
    code: `// Loops can draw pictures!
const height = 5;
for (let row = 1; row <= height; row++) {
  const spaces = " ".repeat(height - row);
  const stars = "*".repeat(row * 2 - 1);
  console.log(spaces + stars);
}`,
  },
  {
    name: "FizzBuzz",
    code: `for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}`,
  },
  {
    name: "The Golden Spiral",
    code: `// Fibonacci: each number is the sum of the two before it.
let a = 0, b = 1;
const sequence = [];
for (let i = 0; i < 15; i++) {
  sequence.push(a);
  [a, b] = [b, a + b];
}
console.log(sequence.join(", "));`,
  },
  {
    name: "Sieve of Primes",
    code: `// The Sieve of Eratosthenes finds every prime up to n.
const n = 60;
const isPrime = Array(n + 1).fill(true);
isPrime[0] = isPrime[1] = false;
for (let p = 2; p * p <= n; p++) {
  if (!isPrime[p]) continue;
  for (let multiple = p * p; multiple <= n; multiple += p) isPrime[multiple] = false;
}
console.log(isPrime.map((ok, i) => (ok ? i : null)).filter((x) => x !== null));`,
  },
  {
    name: "Party Inventory",
    code: `// Arrays of objects, map, filter and reduce.
const party = [
  { name: "Ranger", level: 4, gold: 120 },
  { name: "Mage", level: 6, gold: 45 },
  { name: "Bard", level: 2, gold: 300 },
];
console.log("Names:", party.map((p) => p.name));
console.log("Level 4+:", party.filter((p) => p.level >= 4).map((p) => p.name));
console.log("Total gold:", party.reduce((sum, p) => sum + p.gold, 0));`,
  },
  {
    name: "Secret Cipher",
    code: `// Shift every letter 3 places along the alphabet.
function encode(text, shift) {
  return text.replace(/[a-z]/gi, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + shift + 26) % 26) + base);
  });
}
const secret = encode("Meet me at the Citadel", 3);
console.log(secret);
console.log(encode(secret, -3));`,
  },
  {
    name: "Dice Roller",
    code: `// Math.random gives a number from 0 up to (not including) 1.
const roll = (sides) => Math.floor(Math.random() * sides) + 1;
const rolls = Array.from({ length: 6 }, () => roll(20));
console.log("You rolled:", rolls);
console.log("Highest:", Math.max(...rolls));
if (rolls.includes(20)) console.log("A natural 20! Critical hit!");`,
  },
];
