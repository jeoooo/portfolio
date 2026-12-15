<script>
  import ElementCell from "./ElementCell.svelte";
  import table from "../../data/periodicTable.json";

  const { families, gaps, elements } = table;

  /** Called with the element when a shipped cell is clicked. */
  let { onselect = undefined } = $props();

  // Mobile: one heading per family that has at least one lit element.
  const litCols = new Set(elements.filter((e) => e.lit).map((e) => e.family ?? e.col));
  const mobileHeadings = families.filter((f) => litCols.has(f.col));
</script>

<div>
  <div class="axis ibm-plex-mono-regular" aria-hidden="true">
    <span>← Reactive · changes monthly</span>
    <hr />
    <span>Inert · stable for years →</span>
  </div>

  <ul class="table" aria-label="Periodic table of tools I have used">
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
      <ElementCell {element} {onselect} />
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
