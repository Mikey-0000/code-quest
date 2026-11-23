// public/js/handbook.js — uncork the bottle, then show one chapter of the old page at a time.

(() => {
  const scene = document.getElementById("bottle-scene");
  const page = document.getElementById("old-page");
  const button = document.getElementById("uncork");
  const tabs = [...document.querySelectorAll(".chapter-tab")];
  const chapters = [...document.querySelectorAll(".chapter")];

  function showChapter(id, scroll) {
    const exists = chapters.some((c) => c.dataset.chapter === id);
    if (!exists) id = chapters[0].dataset.chapter;
    chapters.forEach((c) => (c.hidden = c.dataset.chapter !== id));
    tabs.forEach((t) => t.classList.toggle("active", t.dataset.chapter === id));
    if (scroll) page.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function open(animated) {
    if (animated) {
      scene.classList.add("uncorking");
      if (window.sfx) sfx.play("chest");
      setTimeout(() => {
        scene.classList.add("opened");
        page.classList.add("unrolled");
      }, 900);
    } else {
      scene.classList.add("opened");
      page.classList.add("unrolled");
    }
  }

  // A link straight to a chapter or section (e.g. from the treasure map) skips the bottle.
  const hash = location.hash.slice(1);
  const chapterFromHash = hash.split("-")[0];
  if (hash) {
    open(false);
    showChapter(chapterFromHash, false);
    const target = document.getElementById(hash);
    if (target) setTimeout(() => target.scrollIntoView({ block: "start" }), 50);
  } else {
    page.classList.add("sealed");
    showChapter(chapters[0].dataset.chapter, false);
  }

  // Jumping to a section while already on the page (e.g. a link in another chapter).
  window.addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (!id) return;
    page.classList.remove("sealed");
    open(false);
    showChapter(id.split("-")[0], false);
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ block: "start" });
  });

  button.addEventListener("click", () => {
    page.classList.remove("sealed");
    open(true);
  });

  tabs.forEach((tab) =>
    tab.addEventListener("click", (event) => {
      event.preventDefault();
      showChapter(tab.dataset.chapter, true);
      history.replaceState(null, "", `#${tab.dataset.chapter}`);
    })
  );
})();
