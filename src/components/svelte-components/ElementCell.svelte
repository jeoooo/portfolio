<script>
  /**
   * One cell of the periodic table of tools.
   * - lit:  shipped with it (solid border, hover inverts)
   * - next: on the list to learn next (dashed, full strength, shown on mobile, opens details)
   * - dim:  not used yet (faint, hidden on mobile; opens details when a handler is given)
   */
  let { element, compact = false, current = false, onselect = undefined, search = undefined } = $props();

  const lit = $derived(Boolean(element.lit));
  const next = $derived(!lit && Boolean(element.next));
  // Shipped cells become buttons when someone is listening for a selection.
  const interactive = $derived(!current && typeof onselect === "function");
</script>

{#snippet face()}
  <span class="z ibm-plex-mono-regular">{element.z}</span>
  <img
    class="logo"
    class:invert={element.invert}
    src={element.icon}
    alt=""
    width="16"
    height="16"
    loading="lazy"
    decoding="async"
  />
  <span class="sym font-syne" data-len={Math.min(element.symbol.length, 4)}>{element.symbol}</span>
  <span class="name" class:long={element.name.length > 8}>{element.name}</span>
  {#if next}
    <span class="star" aria-hidden="true">✦</span>
    <span class="sr-only">, up next</span>
  {/if}
{/snippet}

<li
  class="cell"
  class:lit={lit || next}
  class:next
  class:dim={!lit && !next}
  class:compact
  class:interactive
  class:current
  class:s-match={search === "match"}
  class:s-dim={search === "dim"}
  aria-current={current ? "true" : undefined}
  style="--c:{element.col};--r:{element.row};--o:{element.family ?? element.col}"
  aria-hidden={lit || next || interactive ? undefined : "true"}
>
  {#if interactive}
    <button
      type="button"
      class="face"
      aria-haspopup="dialog"
      aria-label="{element.name}, atomic number {element.z}. Open details"
      onclick={() => onselect(element)}
    >
      {@render face()}
    </button>
  {:else}
    <span class="face">{@render face()}</span>
  {/if}
</li>

<style>
  .cell {
    position: relative;
    min-height: 116px;
    border: 2px solid var(--ink);
    background: var(--ground);
    color: var(--ink);
    order: var(--o); /* mobile: sit under the family heading (headings use inline order) */
    transition: background 0.15s, color 0.15s, opacity 0.2s;
  }

  /* The inner face holds the cell's grid; it is a <button> when the cell is clickable. */
  .face {
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-rows: auto 1fr auto;
    width: 100%;
    height: 100%;
    min-height: inherit;
    padding: 8px 8px 10px;
    margin: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: inherit;
  }
  button.face {
    cursor: pointer;
  }
  button.face:focus-visible {
    outline: 3px solid var(--ink);
    outline-offset: 3px;
  }

  .z {
    grid-area: 1 / 1;
    font-size: var(--text-xs);
    line-height: 1.2;
    color: var(--muted-warm);
    font-variant-numeric: tabular-nums;
  }

  .logo {
    grid-area: 1 / 2;
    width: 16px;
    height: 16px;
    object-fit: contain;
    filter: var(--logo-filter);
  }
  /* Single-colour SVGs that ship dark: force them to the ink colour. */
  .logo.invert {
    filter: var(--logo-mono-filter);
  }

  .sym {
    grid-area: 2 / 1 / 3 / 3;
    align-self: center;
    justify-self: center;
    font-size: var(--text-2xl);
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .name {
    grid-area: 3 / 1 / 4 / 3;
    font-family: var(--brand-font-mono);
    font-size: var(--text-xs);
    line-height: 1.35;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  /* Hover/focus invert, same gesture as the hero's link tiles. */
  .cell.lit:hover,
  .cell:has(.face:focus-visible) {
    background: var(--ink);
    color: var(--ground);
  }
  .cell.lit:hover .z,
  .cell:has(.face:focus-visible) .z {
    color: var(--ground);
  }
  .cell.lit:hover .logo,
  .cell:has(.face:focus-visible) .logo {
    filter: var(--logo-filter-hover);
  }
  .cell.lit:hover .logo.invert,
  .cell:has(.face:focus-visible) .logo.invert {
    filter: var(--logo-mono-filter-hover);
  }


  /* Stack search: everything that does not match drops to 15%, matches invert like a hover.
     Dimmed cells stay fully clickable. */
  .cell.s-dim {
    opacity: 0.15;
  }
  .cell.s-match,
  .cell.dim.s-match {
    background: var(--ink);
    color: var(--ground);
    border-color: var(--ink);
    z-index: 1;
  }
  .cell.s-match .z,
  .cell.s-match .sym,
  .cell.s-match .name,
  .cell.s-match .star {
    color: var(--ground);
  }
  .cell.s-match .logo {
    opacity: 1;
    filter: var(--logo-filter-hover);
  }
  .cell.s-match .logo.invert {
    filter: var(--logo-mono-filter-hover);
  }

  /* Up next: a dashed ink border at full strength, with a star. Hover inverts like a shipped cell. */
  .cell.next {
    border-style: dashed;
  }
  .star {
    position: absolute;
    right: 5px;
    bottom: 3px;
    font-size: 0.6rem;
    line-height: 1;
    color: var(--ink);
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  /* Undiscovered: same cell, quieter. Mobile drops these entirely. */
  .dim {
    display: none;
  }

  @media (min-width: 1100px) {
    .cell {
      grid-column: var(--c);
      grid-row: var(--r);
      aspect-ratio: 1 / 1.3;
      min-height: 0;
    }
    .face {
      padding: 4px 3px;
    }
    .logo {
      width: 14px;
      height: 14px;
    }
    /* Syne is wide: shrink the symbol as it gets longer so it stays inside the cell. */
    .sym {
      font-size: 1.05rem;
      font-weight: 700;
    }
    .sym[data-len="3"] {
      font-size: 0.78rem;
    }
    .sym[data-len="4"] {
      font-size: 0.66rem;
    }
    .name.long {
      font-size: 0.5rem;
      letter-spacing: -0.03em;
    }
    .name {
      display: block;
      align-self: start;
      min-height: 2.3em;
      text-align: center;
      font-family: var(--brand-font);
      font-size: 0.625rem;
      line-height: 1.15;
      letter-spacing: -0.02em;
      text-transform: none;
      color: var(--muted-warm);
      overflow-wrap: break-word;
      hyphens: none;
    }
    .cell.lit:hover .name,
    .cell:has(.face:focus-visible) .name {
      color: var(--ground);
    }

    .dim {
      display: block;
      border: 1px solid var(--rule);
    }
    .dim .z,
    .dim .sym,
    .dim .name {
      color: color-mix(in srgb, var(--muted-warm) 55%, transparent);
    }
    .dim .logo {
      opacity: 0.4;
    }
    .dim .sym {
      font-weight: 500;
    }
    /* Clickable, but still quieter than a used cell until pointed at. */
    .dim.interactive:hover,
    .dim.interactive:has(.face:focus-visible) {
      border-color: var(--ink);
    }
    .dim.interactive:hover .z,
    .dim.interactive:hover .sym,
    .dim.interactive:hover .name,
    .dim.interactive:has(.face:focus-visible) .sym,
    .dim.interactive:has(.face:focus-visible) .name {
      color: var(--ink);
    }
    .dim.interactive:hover .logo {
      opacity: 1;
    }
  }

  /* Compact: a standalone chip (Experience / Projects / modal family row).
     Same anatomy and type scale as a desktop table cell, at a fixed size.
     Declared last so it wins over the table-placement rules above at every width. */
  .cell.compact {
    grid-column: auto;
    grid-row: auto;
    order: 0;
    display: block;
    width: 64px;
    min-height: 0;
    aspect-ratio: 1 / 1.3;
    border: 2px solid var(--ink);
  }
  .compact .face {
    padding: 4px 3px;
  }
  .compact .z {
    font-size: var(--text-xs);
    line-height: 1.2;
  }
  .compact .logo {
    width: 14px;
    height: 14px;
  }
  .compact .sym {
    font-size: 1.05rem;
    font-weight: 700;
  }
  .compact .sym[data-len="3"] {
    font-size: 0.78rem;
  }
  .compact .sym[data-len="4"] {
    font-size: 0.66rem;
  }
  .compact .name {
    display: block;
    align-self: start;
    min-height: 2.3em;
    text-align: center;
    font-family: var(--brand-font);
    font-size: 0.625rem;
    line-height: 1.15;
    letter-spacing: -0.02em;
    text-transform: none;
    color: var(--muted-warm);
    overflow-wrap: break-word;
    hyphens: none;
  }
  .compact .name.long {
    font-size: 0.5rem;
    letter-spacing: -0.03em;
  }
  .compact:hover .name,
  .compact:has(.face:focus-visible) .name {
    color: var(--ground);
  }

  /* The element currently open in the modal, shown among its siblings. */
  .cell.current {
    border-style: dashed;
    opacity: 0.5;
  }
</style>
