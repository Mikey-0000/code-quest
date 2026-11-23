// public/js/ambience.js — loaded on every page: drifting embers and the sound on/off button.

(() => {
  // ---------- Sound toggle ----------
  const button = document.getElementById("sound-toggle");
  if (button && window.sfx) {
    const show = () => {
      const on = sfx.isOn();
      button.setAttribute("aria-pressed", String(on));
      button.title = on ? "Sound on (click to mute)" : "Sound off (click to unmute)";
      button.classList.toggle("muted", !on);
    };
    button.addEventListener("click", () => {
      sfx.setOn(!sfx.isOn());
      show();
      sfx.play("pass");
    });
    show();
  }

  // ---------- Close the "More" menu when clicking elsewhere ----------
  const more = document.querySelector(".nav-more");
  if (more) {
    document.addEventListener("click", (event) => {
      if (more.open && !more.contains(event.target)) more.open = false;
    });
  }

  // ---------- Embers rising from the bottom of the screen ----------
  // Skipped if the player has asked their computer for less motion.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "embers";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");

  const COUNT = 36;
  let width = 0;
  let height = 0;
  const embers = [];

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function spawn(ember, anywhere) {
    ember.x = Math.random() * width;
    ember.y = anywhere ? Math.random() * height : height + 10;
    ember.size = 0.8 + Math.random() * 2;
    ember.speed = 12 + Math.random() * 28; // pixels per second, upwards
    ember.sway = 10 + Math.random() * 30;
    ember.phase = Math.random() * Math.PI * 2;
    ember.life = 0;
    ember.maxLife = 5 + Math.random() * 7; // seconds
    return ember;
  }

  resize();
  for (let i = 0; i < COUNT; i++) embers.push(spawn({}, true));
  window.addEventListener("resize", resize);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    ctx.clearRect(0, 0, width, height);
    for (const e of embers) {
      e.life += dt;
      e.y -= e.speed * dt;
      const x = e.x + Math.sin(e.phase + e.life * 1.3) * e.sway;
      const fade = Math.sin(Math.min(e.life / e.maxLife, 1) * Math.PI); // fade in, then out
      if (e.life > e.maxLife || e.y < -10) spawn(e, false);

      const glow = ctx.createRadialGradient(x, e.y, 0, x, e.y, e.size * 4);
      glow.addColorStop(0, `rgba(255, 210, 120, ${0.9 * fade})`);
      glow.addColorStop(0.4, `rgba(255, 130, 40, ${0.45 * fade})`);
      glow.addColorStop(1, "rgba(255, 80, 20, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, e.y, e.size * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
