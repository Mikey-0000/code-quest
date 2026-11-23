// public/js/bug-hunt.js — the Bug Hunt minigame.

(() => {
  const data = JSON.parse(document.getElementById("bughunt-data").textContent);
  const SECONDS_PER_BUG = 20;
  const LIVES = 3;
  const COLOURS = ["#6cbf5e", "#e2572b", "#2f7fd1", "#c99a1e", "#7d4fd0", "#2f9e8a", "#d8362a"];

  const $ = (id) => document.getElementById(id);
  const bug = $("code-bug");
  const panels = { start: $("bh-start"), game: $("bh-game"), end: $("bh-end") };

  let order, round, lives, score, combo, fixed, timeLeft, timer, locked;

  const play = (name) => window.sfx && sfx.play(name);
  function show(panel) {
    for (const [name, el] of Object.entries(panels)) el.hidden = name !== panel;
  }

  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function updateHud() {
    $("bh-lives").textContent = "♥".repeat(lives) + "♡".repeat(LIVES - lives);
    $("bh-score").textContent = score;
    $("bh-combo").textContent = `×${combo}`;
    $("bh-fixed").textContent = `${fixed} / ${order.length}`;
  }

  function start() {
    order = shuffle(data.puzzles);
    round = 0;
    lives = LIVES;
    score = 0;
    combo = 0;
    fixed = 0;
    show("game");
    nextBug();
  }

  function nextBug() {
    if (lives <= 0 || round >= order.length) return finish();
    const p = order[round];
    locked = false;
    bug.style.setProperty("--bug-colour", COLOURS[round % COLOURS.length]);
    bug.classList.remove("squashed", "laughing");
    void bug.offsetWidth; // restart the arrival animation
    bug.classList.add("arriving");
    $("bh-goal").textContent = p.goal;
    $("bh-feedback").replaceChildren();
    const code = $("bh-code");
    code.replaceChildren();
    p.lines.forEach((line, i) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "code-line";
      button.textContent = line;
      button.addEventListener("click", () => answer(i));
      li.append(button);
      code.append(li);
    });
    updateHud();
    timeLeft = SECONDS_PER_BUG;
    drawTimer();
    clearInterval(timer);
    timer = setInterval(() => {
      timeLeft -= 0.1;
      drawTimer();
      if (timeLeft <= 0) answer(-1);
    }, 100);
  }

  function drawTimer() {
    const fill = $("bh-timer");
    fill.style.width = `${Math.max(0, (timeLeft / SECONDS_PER_BUG) * 100)}%`;
    fill.classList.toggle("hurry", timeLeft < 6);
  }

  function answer(index) {
    if (locked) return;
    locked = true;
    clearInterval(timer);
    const p = order[round];
    const buttons = [...document.querySelectorAll(".code-line")];
    buttons.forEach((b) => (b.disabled = true));
    buttons[p.bug].classList.add("is-bug");

    const feedback = $("bh-feedback");
    const title = document.createElement("strong");
    const fixLine = document.createElement("pre");
    fixLine.className = "bh-fix";
    fixLine.textContent = `Fix: ${p.fix.trim()}`;
    const why = document.createElement("p");
    why.className = "small";
    why.textContent = p.why;

    if (index === p.bug) {
      combo++;
      fixed++;
      // Points: 10 for the fix + the seconds left + up to 25 for a combo (never more than the server's cap)
      const points = Math.min(10 + Math.ceil(timeLeft) + Math.min(combo - 1, 5) * 5, data.maxPointsPerBug);
      score += points;
      title.textContent = `Squashed! +${points}${combo > 1 ? `  (combo ×${combo})` : ""}`;
      feedback.className = "bh-feedback good";
      bug.classList.add("squashed");
      play("reward");
    } else {
      combo = 0;
      lives--;
      if (index >= 0) buttons[index].classList.add("wrong");
      title.textContent = index < 0 ? "Too slow! The bug got away." : "Missed! That line was fine.";
      feedback.className = "bh-feedback bad";
      bug.classList.add("laughing");
      play("hurt");
    }
    feedback.replaceChildren(title, fixLine, why);
    updateHud();

    const next = document.createElement("button");
    next.type = "button";
    next.className = "stone-button";
    next.textContent = lives > 0 && round + 1 < order.length ? "Next bug ▶" : "See results";
    next.addEventListener("click", () => {
      round++;
      nextBug();
    });
    feedback.append(next);
    next.focus();
  }

  async function finish() {
    clearInterval(timer);
    show("end");
    const won = fixed === order.length;
    $("bh-end-title").textContent = won ? "Every bug squashed!" : lives <= 0 ? "Out of lives!" : "The hunt is over";
    $("bh-end-score").textContent = score;
    $("bh-end-fixed").textContent = `${fixed} / ${order.length}`;
    $("bh-end-xp").textContent = "…";
    const rewards = $("bh-end-rewards");
    rewards.replaceChildren();
    if (won) play("levelup");

    let result;
    try {
      const response = await fetch("/api/bughunt/finish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ score, squashed: fixed }),
      });
      result = await response.json();
      if (!response.ok) throw new Error(result.error);
    } catch (err) {
      $("bh-end-xp").textContent = "not saved";
      addLine(rewards, `Couldn't save this run: ${err.message || "is the server running?"}`);
      return;
    }

    $("bh-end-xp").textContent = `+${result.xpAwarded}`;
    if (result.capped) addLine(rewards, `You've reached today's Bug Hunt XP limit (${data.stats.dailyCap}). Play on for glory and high scores!`);
    if (result.newBest) addLine(rewards, "★ New best score!");
    if (result.leveledUp) addLine(rewards, `LEVEL UP! Lv ${result.level.level} · ${result.level.title}`);
    for (const t of result.newAchievements) addLine(rewards, `Trophy unlocked: ${t.name}`);
    for (const g of result.newGear) addLine(rewards, `New gear: ${g.name}`, g.svg);
    if (result.leveledUp || result.newAchievements.length || result.newGear.length) setTimeout(() => play("trophy"), 400);

    const chip = document.getElementById("hud-level");
    if (chip) chip.textContent = result.level.level;
  }

  function addLine(box, text, svg) {
    const p = document.createElement("p");
    p.className = "bh-reward-line";
    if (svg) {
      const icon = document.createElement("span");
      icon.className = "reward-icon small";
      icon.innerHTML = svg; // artwork made by the server
      p.append(icon);
    }
    p.append(document.createTextNode(text));
    box.append(p);
  }

  $("bh-start-button").addEventListener("click", start);
  $("bh-again").addEventListener("click", start);
})();
