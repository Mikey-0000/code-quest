// challenges/map/index.js — the four locations on the World Map and their questions.
// Practice here is separate from the daily quest: no hearts, rupees or streaks are involved.

const LOCATIONS = [
  {
    id: "village",
    name: "Syntax Village",
    topic: "Coding",
    blurb: "Everyday JavaScript: strings, arrays, objects and conditions.",
    kind: "code",
    color: "#3f9a4a",
    glow: "#a6f0a0",
    questions: require("./coding"),
  },
  {
    id: "peaks",
    name: "Numeral Peaks",
    topic: "Maths for coding",
    blurb: "Primes, divisors, binary, sequences and counting: the maths programmers use.",
    kind: "code",
    color: "#2f7fd1",
    glow: "#8cc8ff",
    questions: require("./maths"),
  },
  {
    id: "citadel",
    name: "The Architect's Citadel",
    topic: "Logic & architecture",
    blurb: "Boolean logic, Big-O, data structures, design patterns and how software is built.",
    kind: "quiz",
    color: "#7d4fd0",
    glow: "#d0b4ff",
    questions: require("./logic"),
  },
  {
    id: "grounds",
    name: "The Proving Grounds",
    topic: "LeetCode-style algorithms",
    blurb: "Classic interview problems: two pointers, hashing, binary search and dynamic programming.",
    kind: "code",
    color: "#c0452f",
    glow: "#ffb070",
    questions: require("./algorithms"),
  },
];

// Give every question a stable id ("village-1" ... "grounds-25") and its number.
for (const location of LOCATIONS) {
  location.questions.forEach((q, i) => {
    q.number = i + 1;
    q.id = `${location.id}-${i + 1}`;
    q.kind = location.kind;
    if (location.kind === "code") {
      q.starterCode = `function ${q.fn}(${q.params.join(", ")}) {\n  // Your code here\n}\n`;
    }
  });
}

function getLocation(id) {
  return LOCATIONS.find((l) => l.id === id) || null;
}

function getQuestion(locationId, number) {
  const location = getLocation(locationId);
  if (!location) return null;
  return location.questions[number - 1] || null;
}

module.exports = { LOCATIONS, getLocation, getQuestion };
