<script>
  import ElementCell from "./ElementCell.svelte";
  import ElementModal from "./ElementModal.svelte";
  import table from "../../data/periodicTable.json";

  /** Element names, as they appear in periodicTable.json (e.g. "React", "PostgreSQL"). */
  let { names = [] } = $props();

  // The element whose details are open (null = closed). Same modal as the Stack table.
  let selected = $state(null);

  const byName = new Map(table.elements.map((e) => [e.name, e]));

  // Chips read like a row of the table: ascending atomic number.
  const chips = $derived(
    names
      .map((name) => byName.get(name))
      .filter(Boolean)
      .sort((a, b) => a.z - b.z)
      .map((e) => ({ ...e, lit: true }))
  );
</script>

{#if chips.length}
  <ul class="chips" aria-label="Tech used">
    {#each chips as element (element.z)}
      <ElementCell {element} compact onselect={(el) => (selected = el)} />
    {/each}
  </ul>
  <!-- Mounted only while open, so a page with many chip rows carries a single dialog. -->
  {#if selected}
    <ElementModal element={selected} onselect={(el) => (selected = el)} onclose={() => (selected = null)} />
  {/if}
{/if}

<style>
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 1.5rem 0 0;
    padding: 0;
    list-style: none;
  }
</style>
