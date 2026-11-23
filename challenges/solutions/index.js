// challenges/solutions/index.js — look up hints and model solutions.
//   forDaily("reverse-string")  -> { hints, solution, explanation, complexity }
//   forMap("village-3")         -> same shape

const bank = require("./bank");
const map = { ...require("./village"), ...require("./peaks"), ...require("./grounds") };

module.exports = {
  forDaily: (slug) => bank[slug] || null,
  forMap: (questionId) => map[questionId] || null,
  bank,
  map,
};
