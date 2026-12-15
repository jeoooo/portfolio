// Shared by the Stack table (which owns the toggle) and the element modal (which reads it).
// By default the modal shows what I actually know: used tools in full, up-next tools in part,
// not-yet tools locked. `all` lifts that for visitors who want every fact.
const KEY = "portfolio-reveal-all";

// Drawn once per page load. Up-next tools pick their readable fields from this, so the pick
// is stable while someone browses and changes the next time the page loads.
export const visitSeed = Math.floor(Math.random() * 4294967296);

export const reveal = $state({ all: false });

export function loadReveal() {
  try {
    reveal.all = localStorage.getItem(KEY) === "1";
  } catch (e) {}
}

export function setReveal(on) {
  reveal.all = on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch (e) {}
}
