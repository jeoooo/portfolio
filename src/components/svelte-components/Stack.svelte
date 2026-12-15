<script>
  import { onMount } from "svelte";
  import PeriodicTable from "./PeriodicTable.svelte";
  import ElementModal from "./ElementModal.svelte";
  import table from "../../data/periodicTable.json";

  // The element whose details are open (null = closed).
  let selected = $state(null);

  // ---- Search -------------------------------------------------------------------------
  // Desktop: just start typing. The text shows large over the table, everything that does not
  // match drops to 15%, matches invert. Phones: a pinned search bar (no key capture).
  // Never a trap: only letters, digits, + # . space, Backspace and Esc are taken; the search clears
  // itself after 6s idle, on Esc, on the clear button, on a click elsewhere, and when the
  // Stack leaves the screen. All cells stay clickable while it is on.
  const IDLE_MS = 6000;
  const MAX_LEN = 40;

  // Letters, digits and + # . are searchable, so "c++", "c#", ".net" and "node.js" all work.
  const KEEP = /[^a-z0-9+#.]/g;
  const TYPEABLE = /^[a-z0-9+#.]$/i;

  const index = table.elements.map((e) => {
    const tokens = e.name.toLowerCase().split(/[^a-z0-9+#.]+/).filter(Boolean);
    // "node.js" is searchable as node.js, node and js; ".net" as .net and net.
    const words = [...new Set(tokens.flatMap((t) => [t, ...t.split(".").filter(Boolean)]))];
    return {
      z: e.z,
      sym: e.symbol.toLowerCase().replace(KEEP, ""),
      words,
      flat: tokens.join(""),
      // Phones only show shipped / up-next cells, so only those can match there.
      shownOnPhone: Boolean(e.lit || e.next),
    };
  });

  function test(e, q) {
    return (
      e.sym === q ||
      e.flat.startsWith(q) ||
      e.words.some((w) => w.startsWith(q)) ||
      (q.length >= 3 && e.flat.includes(q))
    );
  }

  let query = $state("");
  let selectedOpen = $derived(selected !== null);
  let wide = $state(true);
  let mounted = $state(false);
  let inView = $state(false);
  let typing = $state(false); // phone bar has focus
  let section;
  let timer;

  const matches = $derived.by(() => {
    const q = query.toLowerCase().replace(KEEP, "");
    if (!q) return null;
    return new Set(index.filter((e) => (wide || e.shownOnPhone) && test(e, q)).map((e) => e.z));
  });

  const status = $derived(
    matches === null ? "" : matches.size === 0 ? "No matching tools" : `${matches.size} matching ${matches.size === 1 ? "tool" : "tools"}`,
  );

  function clear() {
    query = "";
    typing = false;
    clearTimeout(timer);
    if (document.activeElement?.id === "stack-search") document.activeElement.blur();
  }

  // Idle expiry. Paused while the details modal is open or the phone bar is being typed in.
  $effect(() => {
    clearTimeout(timer);
    if (query && !selectedOpen && !typing) timer = setTimeout(clear, IDLE_MS);
    return () => clearTimeout(timer);
  });

  // Phone field: same characters as the desktop keys, nothing else.
  function onfield(e) {
    const v = e.currentTarget.value.replace(/[^a-z0-9+#. ]/gi, "").replace(/^\s+/, "");
    if (v !== e.currentTarget.value) e.currentTarget.value = v;
    query = v;
  }

  function interactiveTarget(el) {
    return Boolean(el?.closest?.("button, a, summary, [role=button]"));
  }

  function onkeydown(e) {
    if (e.key === "Escape") {
      // With the modal open, Esc belongs to the modal; the next Esc clears the search.
      if (query && !selectedOpen) {
        clear();
        e.preventDefault();
      }
      return;
    }
    if (!wide || !inView || selectedOpen) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.target?.closest?.("input, textarea, select, [contenteditable]")) return;

    if (e.key.length === 1 && TYPEABLE.test(e.key)) {
      if (query.length < MAX_LEN) query += e.key;
      e.preventDefault();
    } else if (e.key === " " && query && !interactiveTarget(e.target)) {
      if (query.length < MAX_LEN) query += " ";
      e.preventDefault();
    } else if (e.key === "Backspace" && query) {
      query = query.slice(0, -1);
      e.preventDefault();
    }
  }

  function onclick(e) {
    if (!query || selectedOpen) return;
    if (e.target?.closest?.(".cell, .search-ui")) return;
    clear();
  }

  // Phones: bring the first match into view.
  let scrollTimer;
  $effect(() => {
    clearTimeout(scrollTimer);
    if (wide || !matches || matches.size === 0) return;
    scrollTimer = setTimeout(() => {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      section?.querySelector(".cell.s-match")?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }, 250);
    return () => clearTimeout(scrollTimer);
  });

  onMount(() => {
    const mq = matchMedia("(min-width: 1100px)");
    const onMq = () => {
      wide = mq.matches;
      clear();
    };
    wide = mq.matches;
    mq.addEventListener("change", onMq);

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) clear();
    });
    io.observe(section);

    mounted = true;
    return () => {
      mq.removeEventListener("change", onMq);
      io.disconnect();
    };
  });
</script>

<svelte:window {onkeydown} {onclick} />

<section bind:this={section} class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 border-t-2 border-white">
  <h2 class="font-extrabold font-syne uppercase mb-4 leading-none" style="font-size: clamp(2rem, 8vw, 3.75rem);">Stack</h2>
  <p class="text-sm ibm-plex-sans-regular text-gray-400 mb-8 sm:mb-12">*encountered so far</p>

  {#if mounted && !wide}
    <div class="search-ui bar ibm-plex-mono-regular">
      <label class="sr-only" for="stack-search">Search the stack</label>
      <svg class="mag" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="2" />
        <path d="M12.5 12.5 18 18" stroke="currentColor" stroke-width="2" />
      </svg>
      <input
        id="stack-search"
        type="search"
        placeholder="Search tools"
        autocomplete="off"
        autocapitalize="off"
        autocorrect="off"
        spellcheck="false"
        enterkeyhint="search"
        maxlength={MAX_LEN}
        value={query}
        oninput={onfield}
        onfocus={() => (typing = true)}
        onblur={() => (typing = false)}
      />
      {#if matches}<span class="count">{matches.size ? `${matches.size} found` : "none"}</span>{/if}
      {#if query}<button type="button" class="x" onclick={clear} aria-label="Clear search">✕</button>{/if}
    </div>
  {/if}

  <PeriodicTable onselect={(element) => (selected = element)} {matches} />
  <ElementModal element={selected} onselect={(element) => (selected = element)} onclose={() => (selected = null)} />

  <p class="sr-only" role="status" aria-live="polite">{status}</p>
</section>

{#if mounted && wide && query}
  <div class="typed search-ui" aria-hidden="true">
    <p class="text font-syne">{query}</p>
    <button type="button" class="x ibm-plex-mono-regular" tabindex="-1" onclick={clear}>✕ clear <kbd>esc</kbd></button>
    {#if !selectedOpen}{#key query}<i class="drain"></i>{/key}{/if}
  </div>
{/if}

<style>
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  /* Phones: pinned under the navbar (3rem) for as long as the Stack is on screen. */
  .bar {
    position: sticky;
    top: 3rem;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin: 0 0 1rem;
    padding: 0.6rem 0.75rem;
    background: var(--ground);
    border: 2px solid var(--ink);
    color: var(--ink);
  }
  .mag {
    flex: none;
  }
  .bar input {
    flex: 1;
    min-width: 0;
    padding: 0.2rem 0;
    border: 0;
    outline: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 1rem; /* 16px: iOS does not zoom the page on focus */
    -webkit-appearance: none;
    appearance: none;
  }
  .bar input::placeholder {
    color: var(--muted);
  }
  .bar input::-webkit-search-cancel-button {
    display: none;
  }
  .bar:focus-within {
    outline: 3px solid var(--rule);
    outline-offset: 2px;
  }
  .count {
    flex: none;
    font-size: var(--text-xs);
    color: var(--muted);
  }
  .x {
    flex: none;
    min-width: 44px;
    min-height: 32px;
    padding: 0 0.6rem;
    border: 1px solid var(--ink);
    background: var(--ground);
    color: var(--ink);
    font-size: var(--text-xs);
    cursor: pointer;
  }
  .x:hover {
    background: var(--ink);
    color: var(--ground);
  }

  /* Desktop: the typed text sits centred over the table. It never takes a click. */
  .typed {
    position: fixed;
    inset: 0;
    z-index: 45;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    pointer-events: none;
  }
  .text {
    margin: 0;
    max-width: 90vw;
    overflow: hidden;
    white-space: pre;
    text-overflow: clip;
    font-size: clamp(3rem, 8vw, 6.5rem);
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.03em;
    color: var(--ink);
    /* A ground-coloured ring keeps it readable over inverted (matching) cells. */
    text-shadow:
      3px 0 0 var(--ground), -3px 0 0 var(--ground), 0 3px 0 var(--ground), 0 -3px 0 var(--ground),
      2px 2px 0 var(--ground), -2px -2px 0 var(--ground), 2px -2px 0 var(--ground), -2px 2px 0 var(--ground);
  }
  .typed .x {
    pointer-events: auto;
    background: var(--ground);
  }
  .typed kbd {
    margin-left: 0.4rem;
    color: var(--muted);
    font: inherit;
  }
  .typed .x:hover kbd {
    color: inherit;
  }
  .drain {
    display: block;
    width: 120px;
    height: 2px;
    background: var(--ink);
    transform-origin: left;
    animation: drain 6s linear forwards;
  }
  @keyframes drain {
    to {
      transform: scaleX(0);
    }
  }
</style>
