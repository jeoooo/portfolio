<script>
  import PeriodicTable from "./PeriodicTable.svelte";
  import ElementModal from "./ElementModal.svelte";

  // The element whose details are open (null = closed).
  let selected = $state(null);
</script>

<section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 border-t-2 border-white">
  <h2 class="font-extrabold font-syne uppercase mb-4 leading-none" style="font-size: clamp(2rem, 8vw, 3.75rem);">Stack</h2>
  <p class="text-sm ibm-plex-sans-regular text-gray-400 mb-8 sm:mb-12">*encountered so far</p>

  <PeriodicTable onselect={(element) => (selected = element)} />
  <ElementModal element={selected} onselect={(element) => (selected = element)} onclose={() => (selected = null)} />
</section>
