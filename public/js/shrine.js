// public/js/shrine.js — spin the Daily Shrine wheel. The server picks the result; we animate it.

(() => {
  const data = JSON.parse(document.getElementById("shrine-data").textContent);
  const spinner = document.getElementById("wheel-spinner");
  const button = document.getElementById("spin-button");
  const sliceAngle = 360 / data.segments;

  // Already spun today: show the wheel resting on today's result.
  if (data.today) spinner.style.transform = `rotate(${-(data.today.segment + 0.5) * sliceAngle}deg)`;

  button.addEventListener("click", async () => {
    button.disabled = true;
    let reply;
    try {
      const response = await fetch("/api/shrine/spin", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      reply = await response.json();
      if (!response.ok) throw new Error(reply.error);
    } catch (err) {
      button.textContent = "The shrine is silent. Try again later.";
      return;
    }

    // Several full turns, then stop with the winning slice under the pointer at the top.
    const wobble = (Math.random() - 0.5) * sliceAngle * 0.6;
    const finalAngle = 360 * 6 - (reply.spin.segment + 0.5) * sliceAngle + wobble;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    spinner.style.transition = reduceMotion ? "none" : "transform 4.2s cubic-bezier(0.15, 0.85, 0.25, 1)";
    spinner.style.transform = `rotate(${finalAngle}deg)`;
    if (window.sfx) {
      // A ticking sound that slows down with the wheel
      let t = 0;
      for (let i = 0; i < 18; i++) {
        t += 60 + i * i * 2.2;
        setTimeout(() => sfx.play("pass"), t);
      }
    }

    setTimeout(() => {
      document.getElementById("fortune-xp").textContent = reply.spin.jackpot ? `★ JACKPOT! +${reply.spin.xp} XP ★` : `+${reply.spin.xp} XP`;
      document.getElementById("fortune-text").textContent = `“${reply.spin.fortune}”`;
      const fortune = document.getElementById("fortune");
      fortune.hidden = false;
      fortune.classList.toggle("jackpot", reply.spin.jackpot);
      button.textContent = "Come back tomorrow";
      if (window.sfx) sfx.play(reply.spin.jackpot ? "levelup" : "reward");
      if (reply.leveledUp) {
        const up = document.createElement("p");
        up.className = "fortune-levelup";
        up.textContent = `LEVEL UP! Lv ${reply.level.level} · ${reply.level.title}`;
        fortune.append(up);
      }
      const chip = document.getElementById("hud-level");
      if (chip) chip.textContent = reply.level.level;
    }, reduceMotion ? 50 : 4300);
  });
})();
