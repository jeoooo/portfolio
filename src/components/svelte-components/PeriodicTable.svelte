<script>
  import ElementCell from "./ElementCell.svelte";
  import table from "../../data/periodicTable.json";
  import { onMount } from "svelte";
  import { reveal, loadReveal, setReveal } from "./reveal.svelte.js";

  const { families, gaps, elements } = table;

  /** Called with the element when a shipped cell is clicked. */
  let { onselect = undefined, matches = null } = $props();

  // Mobile: one heading per family that has at least one lit element.
  const litCols = new Set(elements.filter((e) => e.lit || e.next).map((e) => e.family ?? e.col));
  const mobileHeadings = families.filter((f) => litCols.has(f.col));

  // A saved "reveal all" choice is read after hydration so server and client markup match.
  onMount(loadReveal);
</script>

<div>
  <ul class="legend ibm-plex-mono-regular" aria-label="Legend">
    <li><i class="key used"></i>Used</li>
    <li><i class="key next"><b aria-hidden="true">✦</b></i>Up next</li>
    <li class="not-yet"><i class="key off"></i>Not yet</li>
    <li class="reveal">
      <label>
        <input type="checkbox" checked={reveal.all} onchange={(e) => setReveal(e.currentTarget.checked)} />
        <span class="box" aria-hidden="true"></span>
        Reveal all details
      </label>
    </li>
  </ul>

  <div class="axis ibm-plex-mono-regular" aria-hidden="true">
    <span>← Reactive · changes monthly</span>
    <hr />
    <span>Inert · stable for years →</span>
  </div>

  <ul class="table" class:searching={matches !== null} aria-label="Periodic table of tools I have used">
    <!-- Headings are first in the DOM so they sort ahead of their cells on mobile. -->
    {#each mobileHeadings as family (family.col)}
      <li class="family-heading font-syne" style="order:{family.col}">{family.label}</li>
    {/each}

    {#each families as family (family.col)}
      <li class="family-head ibm-plex-mono-regular" style="--c:{family.col}" aria-hidden="true">
        <b>{family.col}</b>{family.short}
      </li>
    {/each}

    {#each gaps as gap (gap.label)}
      <li class="gap ibm-plex-mono-regular" style="--c:{gap.col};--r:{gap.row}" aria-hidden="true">
        {gap.label}
      </li>
    {/each}

    {#each elements as element (element.z)}
      <ElementCell {element} {onselect} search={matches ? (matches.has(element.z) ? "match" : "dim") : undefined} />
    {/each}
  </ul>
</div>

<style>
  .table {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
    gap: 12px;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.5rem;
    margin: 0 0 1.25rem;
    padding: 0;
    list-style: none;
    font-size: var(--text-xs);
    letter-spacing: 0.04em;
    color: var(--muted);
  }
  .legend li {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
  .key {
    position: relative;
    display: inline-block;
    flex: none;
    width: 14px;
    height: 18px;
    border: 2px solid var(--ink);
  }
  .key.next {
    border-style: dashed;
  }
  .key.next b {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 0.5rem;
    font-weight: 400;
    color: var(--ink);
  }
  .key.off {
    border: 1px solid var(--rule);
  }
  .legend .reveal {
    margin-left: auto;
  }
  .reveal label {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
    color: var(--ink);
  }
  .reveal input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
  }
  .reveal .box {
    position: relative;
    width: 14px;
    height: 14px;
    border: 1.5px solid var(--ink);
  }
  .reveal input:checked + .box {
    background: var(--ink);
  }
  .reveal input:checked + .box::after {
    content: "";
    position: absolute;
    left: 3px;
    top: 0;
    width: 4px;
    height: 8px;
    border: solid var(--ground);
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }
  .reveal input:focus-visible + .box {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
  }
  /* Mobile hides the undiscovered cells, so the key for them goes too. */
  .not-yet {
    display: none !important;
  }
  @media (min-width: 1100px) {
    .not-yet {
      display: inline-flex !important;
    }
  }

  .family-heading {
    grid-column: 1 / -1;
    margin-top: 1.5rem;
    padding: 2rem 0 0.5rem;
    border-top: 1px solid var(--ink);
    font-size: var(--text-2xl);
    font-weight: 800;
    line-height: 1.25;
  }
  .family-heading:first-child {
    margin-top: 0;
  }

  .family-heading,
  .family-head,
  .gap {
    transition: opacity 0.2s;
  }
  .table.searching .family-heading,
  .table.searching .family-head,
  .table.searching .gap {
    opacity: 0.15;
  }

  .axis,
  .family-head,
  .gap {
    display: none;
  }

  @media (min-width: 1100px) {
    .family-heading {
      display: none;
    }

    .axis {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
      font-size: var(--text-xs);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted-warm);
    }
    .axis hr {
      flex: 1;
      height: 1px;
      border: 0;
      background: var(--rule);
    }

    .table {
      grid-template-columns: repeat(18, 1fr);
      grid-template-rows: auto repeat(7, auto) 20px repeat(3, auto);
      gap: 4px;
    }

    .family-head {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      grid-column: var(--c);
      grid-row: 1;
      padding-bottom: 6px;
      font-size: 0.625rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .family-head b {
      font-weight: 400;
      color: var(--muted-warm);
    }

    .gap {
      display: flex;
      align-items: center;
      justify-content: center;
      grid-column: var(--c);
      grid-row: var(--r);
      aspect-ratio: 1 / 1.3;
      border: 1px dashed var(--rule);
      font-size: var(--text-xs);
      color: color-mix(in srgb, var(--muted-warm) 55%, transparent);
    }
  }
</style>
