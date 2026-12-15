<script>
  import BohrAtom from "./BohrAtom.svelte";
  import ElementCell from "./ElementCell.svelte";
  import table from "../../data/periodicTable.json";
  import allDetails from "../../data/elementDetails.json";
  import { reveal, visitSeed } from "./reveal.svelte.js";

  /**
   * Details for one element of the tools table, in a native <dialog>.
   * `element` null = closed. `onselect(el)` switches to a sibling, `onclose()` clears the selection.
   */
  let { element: incoming = null, onselect, onclose } = $props();

  // Keep showing the last element while the dialog fades out, so it does not empty before it goes.
  let kept = null;
  const element = $derived.by(() => {
    if (incoming) kept = incoming;
    return kept;
  });

  let dialog;

  const detail = $derived(element ? allDetails[element.name] : undefined);
  const family = $derived(element ? table.families.find((f) => f.col === (element.family ?? element.col)) : undefined);
  const siblings = $derived(
    element ? table.elements.filter((e) => (e.family ?? e.col) === (element.family ?? element.col)).sort((a, b) => a.z - b.z) : []
  );

  // Keep the dialog's open state in sync with `element`.
  $effect(() => {
    if (!dialog) return;
    if (incoming && !dialog.open) dialog.showModal();
    else if (!incoming && dialog.open) dialog.close();
  });

  // What the visitor sees: used tools in full; up-next tools in part (I am still exploring
  // them); not-yet tools locked. "Reveal all details" lifts the limits.
  const level = $derived(!element ? "full" : element.lit || reveal.all ? "full" : element.next ? "partial" : "locked");

  // For an up-next tool, which fields are readable is random per page load: seeded by the tool's
  // name plus a seed drawn once per visit, so it holds steady while browsing and reshuffles on reload.
  function seeded(name) {
    let h = 2166136261;
    for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }
  function pickKnown(name, fields) {
    const rand = seeded(name);
    const order = [...fields];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    // Two or three fields are readable; at least one stays hidden.
    const count = Math.min(order.length - 1, 2 + Math.floor(rand() * 2));
    return new Set(order.slice(0, Math.max(1, count)));
  }
  const fields = $derived(
    detail
      ? [
          ["Definition", detail.summary],
          ["Category", detail.category],
          ["Created by", detail.creator],
          ["First release", detail.firstReleased],
          ["License", detail.license],
          ["Written in", detail.writtenIn],
        ].filter(([, v]) => v && v !== "n/a")
      : []
  );
  const known = $derived(level === "partial" && element ? pickKnown(`${element.name}:${visitSeed}`, fields.map(([t]) => t)) : null);
  const hides = (term) => known !== null && !known.has(term);

  const facts = $derived(fields.filter(([term]) => term !== "Definition"));
</script>

<!-- Clicking the backdrop (the dialog element itself) closes it; Esc is native. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
  bind:this={dialog}
  class="element-modal"
  aria-labelledby="element-modal-title"
  onclose={() => onclose?.()}
  onclick={(e) => {
    if (e.target === dialog) dialog.close();
  }}
>
  {#if element}
    <button type="button" class="close ibm-plex-mono-regular" onclick={() => dialog.close()} aria-label="Close details">
      <span class="esc">Esc</span> <span aria-hidden="true">✕</span>
    </button>

    <div class="top">
      <div class="tile" aria-hidden="true">
        <b>{element.z}</b>
        <img src={element.icon} alt="" class:dark={element.invert} />
        <i>{element.symbol}</i>
        <u>{element.name}</u>
      </div>
      <div class="heading">
        <h2 id="element-modal-title" class="font-syne">{element.name}</h2>
        {#if family}<p class="family ibm-plex-mono-regular">Family {family.col} · {family.label}</p>{/if}
        {#if !element.lit && !element.next}<p class="upnext notyet ibm-plex-mono-regular">Not yet · haven't used this one</p>{/if}
        {#if element.next}<p class="upnext ibm-plex-mono-regular"><span aria-hidden="true">✦</span> Up next · on my list to learn, not used yet</p>{/if}
      </div>
    </div>

    <div class="body">
      <div class="atom">
        <BohrAtom z={element.z} />
        <p class="caption ibm-plex-mono-regular">
          {element.z} electrons
        </p>
      </div>

      <div class="info">
        {#if level === "locked"}
          <div class="locked">
            <svg class="lock" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="5" y="11" width="14" height="10" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            <p class="about">Locked. I haven't learned {element.name} yet, so there's nothing honest to say about it.</p>
            <p class="hint ibm-plex-mono-regular">Tick “Reveal all details” above the table to read the facts anyway.</p>
          </div>
        {:else if detail}
          {#if hides("Definition")}
            <p class="about pending"><span aria-hidden="true">▒▒▒▒▒▒▒ ▒▒▒▒▒▒ ▒▒▒▒ ▒▒▒▒▒▒▒▒ ▒▒▒▒▒ ▒▒▒▒▒▒</span><span class="sr-only">Definition not explored yet</span></p>
          {:else}
            <p class="about">{detail.summary}</p>
          {/if}
          <dl>
            {#each facts as [term, value] (term)}
              <dt class="ibm-plex-mono-regular">{term}</dt>
              {#if hides(term)}
                <dd class="pending"><span aria-hidden="true">▒▒▒▒▒▒</span><span class="sr-only">Not explored yet</span></dd>
              {:else}
                <dd>{value}</dd>
              {/if}
            {/each}
          </dl>
          {#if level === "partial"}
            <p class="hint ibm-plex-mono-regular">Still exploring this one, so some of it is blank for now.</p>
          {/if}
        {:else}
          <p class="about">No details written for this one yet.</p>
        {/if}
      </div>
    </div>

    <div class="foot">
      {#if siblings.length > 1}
        <div>
          <p class="label ibm-plex-mono-regular">Same family</p>
          <ul class="chips">
            {#each siblings as sibling (sibling.z)}
              <ElementCell element={sibling} compact current={sibling.z === element.z} {onselect} />
            {/each}
          </ul>
        </div>
      {/if}
      {#if detail && level !== "locked"}
        <div class="links ibm-plex-mono-regular">
          {#if detail.docs}<a href={detail.docs} target="_blank" rel="noopener noreferrer">Documentation ↗</a>{/if}
          {#if detail.repo && level === "full"}<a href={detail.repo} target="_blank" rel="noopener noreferrer">Source ↗</a>{/if}
        </div>
      {/if}
    </div>
  {/if}
</dialog>

<style>
  :global(body:has(dialog.element-modal[open])) {
    overflow: hidden;
  }

  .element-modal {
    position: fixed;
    inset: 0;
    margin: auto;
    width: min(960px, calc(100% - 2rem));
    max-height: calc(100dvh - 2rem);
    overflow-y: auto;
    padding: 0;
    border: 2px solid var(--ink);
    background: var(--ground);
    color: var(--ink);
  }

  /* Fade (and a small lift) in and out instead of cutting. The discrete transitions keep the
     dialog and its backdrop rendered while they fade out; browsers without them just cut. */
  .element-modal {
    opacity: 0;
    transform: translateY(10px) scale(0.985);
    transition:
      opacity 0.22s ease,
      transform 0.22s ease,
      overlay 0.22s allow-discrete,
      display 0.22s allow-discrete;
  }
  .element-modal[open] {
    opacity: 1;
    transform: none;
  }
  .element-modal::backdrop {
    background-color: transparent;
    transition:
      background-color 0.22s ease,
      overlay 0.22s allow-discrete,
      display 0.22s allow-discrete;
  }
  .element-modal[open]::backdrop {
    background-color: var(--scrim);
  }
  @starting-style {
    .element-modal[open] {
      opacity: 0;
      transform: translateY(10px) scale(0.985);
    }
    .element-modal[open]::backdrop {
      background-color: transparent;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .element-modal,
    .element-modal::backdrop {
      transition: none;
    }
  }

  .close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    height: 2.5rem;
    padding: 0 0.75rem;
    border: 1px solid var(--ink);
    background: transparent;
    color: var(--ink);
    font-size: var(--text-xs);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: pointer;
  }
  .close:hover,
  .close:focus-visible {
    background: var(--ink);
    color: var(--ground);
    outline: none;
  }

  .top {
    display: flex;
    align-items: stretch;
    gap: 2rem;
    padding: 2rem 2rem 0;
  }
  .tile {
    flex: none;
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-rows: auto 1fr auto;
    width: 8.5rem;
    aspect-ratio: 1 / 1.3;
    padding: 8px 10px 10px;
    background: var(--ink);
    color: var(--ground);
  }
  .tile b {
    grid-area: 1 / 1;
    font-family: var(--brand-font-mono);
    font-size: var(--text-sm);
    font-weight: 400;
    opacity: 0.7;
  }
  .tile img {
    grid-area: 1 / 2;
    width: 1.25rem;
    height: 1.25rem;
    object-fit: contain;
    filter: var(--tile-logo-filter);
  }
  /* Icons that ship as dark single-colour SVGs: forced to the colour that reads on the tile. */
  .tile img.dark {
    filter: var(--tile-logo-mono-filter);
  }
  .tile i {
    grid-area: 2 / 1 / 3 / 3;
    align-self: center;
    justify-self: center;
    font-style: normal;
    font-family: var(--brand-font-display);
    font-weight: 800;
    font-size: 2.75rem;
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .tile u {
    grid-area: 3 / 1 / 4 / 3;
    text-decoration: none;
    font-family: var(--brand-font-mono);
    font-size: var(--text-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .heading {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding-bottom: 4px;
    min-width: 0;
  }
  h2 {
    font-size: var(--text-4xl);
    font-weight: 800;
    line-height: 1;
  }
  .upnext {
    display: inline-block;
    margin-top: 0.75rem;
    padding: 3px 8px;
    border: 1px dashed var(--ink);
    font-size: var(--text-xs);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .locked {
    padding: 1.5rem 0;
  }
  .lock {
    display: block;
    margin-bottom: 1rem;
    color: var(--muted-warm);
  }
  .hint {
    margin-top: 1rem;
    font-size: var(--text-xs);
    letter-spacing: 0.06em;
    color: var(--muted-warm);
  }
  .about.pending,
  dd.pending {
    color: var(--muted-warm);
    letter-spacing: 0.1em;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .upnext.notyet {
    border-style: solid;
    border-color: var(--rule);
    color: var(--muted-warm);
  }
  .family {
    margin-top: 0.75rem;
    font-size: var(--text-xs);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--muted-warm);
  }

  .body {
    display: grid;
    grid-template-columns: 300px 1fr;
    gap: 2.5rem;
    padding: 2rem;
    border-bottom: 1px solid var(--rule);
  }
  .caption {
    margin-top: 0.75rem;
    text-align: center;
    font-size: var(--text-xs);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted-warm);
  }
  .about {
    max-width: 56ch;
    margin-bottom: 1.5rem;
    line-height: 1.6;
  }
  dl {
    display: grid;
    grid-template-columns: 8.5rem 1fr;
    border-top: 1px solid var(--rule);
    margin: 0;
  }
  dt,
  dd {
    margin: 0;
    padding: 0.625rem 0;
    border-bottom: 1px solid var(--rule);
  }
  dt {
    padding-top: 0.8rem;
    font-size: var(--text-xs);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted-warm);
  }
  dd {
    font-size: var(--text-sm);
  }

  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.5rem;
    padding: 1.5rem 2rem 2rem;
  }
  .label {
    margin-bottom: 0.625rem;
    font-size: var(--text-xs);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--muted-warm);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .links {
    display: flex;
    gap: 0.5rem;
  }
  .links a {
    display: flex;
    align-items: center;
    height: 2.25rem;
    padding: 0 0.875rem;
    border: 1px solid var(--ink);
    color: var(--ink);
    font-size: var(--text-xs);
    letter-spacing: 0.06em;
    text-decoration: none;
  }
  .links a:hover,
  .links a:focus-visible {
    background: var(--ink);
    color: var(--ground);
    outline: none;
  }

  /* Phones: a full-width sheet pinned to the bottom. */
  @media (max-width: 719px) {
    .element-modal {
      inset: auto 0 0 0;
      width: 100%;
      max-width: none;
      max-height: calc(100dvh - 3rem);
      margin: 0;
      border-width: 2px 0 0;
    }
    .top {
      flex-direction: column;
      gap: 1rem;
      padding: 4rem 1rem 0;
    }
    .tile {
      width: 6rem;
    }
    .tile i {
      font-size: 2.125rem;
    }
    .body {
      grid-template-columns: 1fr;
      gap: 1rem;
      padding: 1rem;
    }
    .atom {
      width: 15rem;
      margin: 0 auto;
    }
    dl {
      grid-template-columns: 8.5rem 1fr;
    }
    .foot {
      flex-direction: column;
      align-items: stretch;
      padding: 1.25rem 1rem 1.5rem;
    }
    .links {
      display: grid;
      grid-template-columns: 1fr 1fr;
    }
    .links a {
      justify-content: center;
      height: 2.75rem;
    }
  }
</style>
