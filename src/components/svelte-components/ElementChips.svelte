<script>
  import ElementCell from "./ElementCell.svelte";
  import table from "../../data/periodicTable.json";

  /** Element names, as they appear in periodicTable.json (e.g. "React", "PostgreSQL"). */
  let { names = [] } = $props();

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
      <ElementCell {element} compact />
    {/each}
  </ul>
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
