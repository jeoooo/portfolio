// Scroll motion for the home page. Plain IntersectionObserver plus CSS transitions; no library.
//
// Rules (see the motion brief on the Doop canvas): one idea per section, small and quick,
// opacity and transform only, and every effect is reversible: scroll back up and it plays
// backwards, with the stagger order mirrored.
//
// Nothing is hidden until this script has marked an element, so with no script, a script
// error, or prefers-reduced-motion the page is simply fully visible.

const STEP = 0.1; // seconds between items revealed together
const CAP = 0.6; // longest stagger delay

function run() {
  const main = document.querySelector("main");
  if (!main || !("IntersectionObserver" in window)) return;

  // Sections with a top rule (the hero section has none and is left alone).
  const sections = [...main.querySelectorAll("section.border-t-2, section.edu")];
  if (!sections.length) return;

  // Individual items: headings, paragraphs, accordions and the table legend. Text inside an
  // accordion, inside the periodic table or inside a dialog moves with its container.
  const items = [...main.querySelectorAll("section :is(h2, h3, p, details.acc, ul.legend)")].filter(
    (el) =>
      sections.some((s) => s.contains(el)) &&
      !el.closest("dialog, ul.table") &&
      (el.matches("details.acc") || !el.closest("details.acc"))
  );

  const tables = [...main.querySelectorAll("ul.table")];

  const targets = [...sections, ...items, ...tables];
  sections.forEach((s) => s.setAttribute("data-rule", ""));
  items.forEach((el) => el.setAttribute("data-reveal", ""));
  tables.forEach((t) => t.setAttribute("data-cascade", ""));

  const byPosition = (a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);

  const io = new IntersectionObserver(
    (entries) => {
      const entering = [];
      const leaving = [];
      for (const entry of entries) {
        const el = entry.target;
        if (entry.isIntersecting) {
          if (!el.hasAttribute("data-in")) entering.push(el);
        } else if (entry.boundingClientRect.top > 0) {
          // Left through the bottom edge: the visitor is scrolling back up, so play it backwards.
          if (el.hasAttribute("data-in")) leaving.push(el);
        }
        // Left through the top edge: it stays revealed, nobody can see it anyway.
      }
      entering.sort(byPosition);
      leaving.sort(byPosition);
      entering.forEach((el, i) => {
        el.style.setProperty("--d", `${Math.min(i * STEP, CAP)}s`);
        el.setAttribute("data-in", "");
      });
      leaving.forEach((el, i) => {
        // Mirrored: the last item to arrive is the first to go.
        el.style.setProperty("--x", `${Math.min((leaving.length - 1 - i) * STEP, CAP)}s`);
        el.removeAttribute("data-in");
      });
    },
    // Reveal when an element is 12% inside the bottom edge; hide again when it drops back out.
    { rootMargin: "0px 0px -12% 0px", threshold: 0 }
  );

  targets.forEach((t) => io.observe(t));
}

try {
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) run();
} catch (e) {
  // Never leave anything hidden if the motion layer fails.
  document.querySelectorAll("[data-reveal], [data-rule], [data-cascade]").forEach((el) => {
    el.removeAttribute("data-reveal");
    el.removeAttribute("data-rule");
    el.removeAttribute("data-cascade");
  });
}
