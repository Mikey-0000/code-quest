// public/js/observatory.js — animated algorithm visualisations with play / step / reset / speed.

(() => {
  const $ = (id) => document.getElementById(id);
  const note = $("obs-note");
  const playButton = $("obs-play");
  let active = "sort";
  let frames = null; // the running generator
  let timer = null;
  let finished = false;

  const randomInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  // Speed 1 waits 0.9s between steps; each notch is 30% faster, down to about 0.04s at speed 10.
  const delay = () => Math.round(900 * Math.pow(0.7, Number($("obs-speed").value) - 1));

  // ---------- Bubble sort ----------
  let bars = [];
  function newBars() {
    bars = Array.from({ length: 14 }, () => randomInt(8, 100));
  }
  function drawSort(frame = { array: bars, sortedFrom: bars.length }) {
    const box = $("sort-bars");
    box.replaceChildren();
    frame.array.forEach((value, i) => {
      const bar = document.createElement("div");
      bar.className = "obs-bar";
      if (frame.comparing && frame.comparing.includes(i)) bar.classList.add("comparing");
      if (frame.swapped && frame.swapped.includes(i)) bar.classList.add("swapped");
      if (i >= frame.sortedFrom) bar.classList.add("sorted");
      bar.style.height = `${value}%`;
      const label = document.createElement("span");
      label.textContent = value;
      bar.append(label);
      box.append(bar);
    });
    $("sort-comparisons").textContent = frame.comparisons || 0;
    $("sort-swaps").textContent = frame.swaps || 0;
  }

  // ---------- Binary search ----------
  let sortedValues = [];
  function newArray() {
    const set = new Set();
    while (set.size < 16) set.add(randomInt(1, 99));
    sortedValues = [...set].sort((a, b) => a - b);
    $("search-target").value = sortedValues[randomInt(0, 15)];
  }
  function drawSearch(frame = { lo: 0, hi: sortedValues.length - 1 }) {
    const box = $("search-cells");
    box.replaceChildren();
    sortedValues.forEach((value, i) => {
      const cell = document.createElement("div");
      cell.className = "obs-cell";
      if (i < frame.lo || i > frame.hi) cell.classList.add("out");
      if (i === frame.mid) cell.classList.add("mid");
      if (i === frame.found) cell.classList.add("found");
      const v = document.createElement("strong");
      v.textContent = value;
      const idx = document.createElement("span");
      idx.className = "obs-index";
      idx.textContent = i;
      const tag = document.createElement("span");
      tag.className = "obs-pointer";
      tag.textContent = [i === frame.lo && "lo", i === frame.mid && "mid", i === frame.hi && "hi"].filter(Boolean).join(" ");
      cell.append(v, idx, tag);
      box.append(cell);
    });
    $("search-steps").textContent = frame.steps || 0;
  }

  // ---------- Pathfinding ----------
  const ROWS = 13;
  const COLS = 25;
  const START = [6, 2];
  const END = [6, 22];
  let walls = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
  let painting = null;
  const isEndpoint = (r, c) => (r === START[0] && c === START[1]) || (r === END[0] && c === END[1]);

  function buildGrid() {
    const grid = $("path-grid");
    grid.style.gridTemplateColumns = `repeat(${COLS}, 1fr)`;
    grid.replaceChildren();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement("div");
        cell.className = "obs-square";
        cell.dataset.key = `${r},${c}`;
        if (r === START[0] && c === START[1]) cell.classList.add("start");
        if (r === END[0] && c === END[1]) cell.classList.add("end");
        cell.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          if (isEndpoint(r, c)) return;
          stop();
          painting = !walls[r][c];
          setWall(r, c, painting);
        });
        cell.addEventListener("pointerenter", () => {
          if (painting !== null && !isEndpoint(r, c)) setWall(r, c, painting);
        });
        grid.append(cell);
      }
    }
  }
  document.addEventListener("pointerup", () => (painting = null));
  function setWall(r, c, on) {
    walls[r][c] = on;
    if (active === "path") resetFrames();
    document.querySelector(`.obs-square[data-key="${r},${c}"]`).classList.toggle("wall", on);
  }
  function drawPath(frame = {}) {
    const visited = new Set(frame.visited || []);
    const frontier = new Set(frame.frontier || []);
    const path = new Set(frame.path || []);
    for (const cell of document.querySelectorAll(".obs-square")) {
      const k = cell.dataset.key;
      cell.classList.toggle("visited", visited.has(k));
      cell.classList.toggle("frontier", frontier.has(k));
      cell.classList.toggle("path", path.has(k));
      cell.classList.toggle("current", frame.current === k);
    }
  }
  function randomWalls() {
    walls = walls.map((row, r) => row.map((_, c) => !isEndpoint(r, c) && Math.random() < 0.28));
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) document.querySelector(`.obs-square[data-key="${r},${c}"]`).classList.toggle("wall", walls[r][c]);
  }

  // ---------- The player: play / pause / step / reset ----------
  const generators = {
    sort: () => Algorithms.bubbleSort(bars),
    search: () => Algorithms.binarySearch(sortedValues, Number($("search-target").value)),
    path: () => Algorithms.bfs(walls, START, END),
  };
  const drawers = { sort: drawSort, search: drawSearch, path: drawPath };
  const intros = {
    sort: "Press Play to watch the bars sort themselves, or Step to go one move at a time.",
    search: "Pick a number to find, then press Play.",
    path: "Draw some walls, then press Play to send the search out from the start.",
  };

  function resetFrames() {
    stop();
    frames = null;
    finished = false;
    drawers[active]();
    note.textContent = intros[active];
    playButton.textContent = "▶ Play";
  }
  function step() {
    if (finished) return;
    if (!frames) frames = generators[active]();
    const { value, done } = frames.next();
    if (done || !value) {
      finished = true;
      stop();
      return;
    }
    drawers[active](value);
    note.textContent = value.note;
    if (value.done) {
      finished = true;
      stop();
      playButton.textContent = "▶ Play";
      if (window.sfx) sfx.play(value.found === -1 || value.path === null ? "fail" : "reward");
    } else if (active === "sort" && value.swapped && window.sfx) {
      sfx.play("pass");
    }
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    playButton.textContent = "▶ Play";
  }
  // Take a step, then wait (pathfinding moves 4x faster, since it has many more steps).
  function loop() {
    step();
    if (!finished && timer !== null) timer = setTimeout(loop, active === "path" ? delay() / 4 : delay());
  }

  playButton.addEventListener("click", () => {
    if (timer !== null) return stop();
    if (finished) resetFrames();
    playButton.textContent = "⏸ Pause";
    timer = setTimeout(loop, 0);
  });
  $("obs-step").addEventListener("click", () => {
    stop();
    step();
  });
  $("obs-reset").addEventListener("click", resetFrames);
  $("sort-shuffle").addEventListener("click", () => { newBars(); resetFrames(); });
  $("search-new").addEventListener("click", () => { newArray(); resetFrames(); });
  $("search-target").addEventListener("input", resetFrames);
  $("path-random").addEventListener("click", () => { randomWalls(); resetFrames(); });
  $("path-clear").addEventListener("click", () => {
    walls = walls.map((row) => row.map(() => false));
    document.querySelectorAll(".obs-square.wall").forEach((c) => c.classList.remove("wall"));
    resetFrames();
  });

  for (const tab of document.querySelectorAll(".obs-tabs .chapter-tab")) {
    tab.addEventListener("click", () => {
      active = tab.dataset.tab;
      document.querySelectorAll(".obs-tabs .chapter-tab").forEach((t) => t.classList.toggle("active", t === tab));
      document.querySelectorAll(".obs-panel").forEach((p) => (p.hidden = p.dataset.panel !== active));
      resetFrames();
    });
  }

  newBars();
  newArray();
  buildGrid();
  resetFrames();
})();
