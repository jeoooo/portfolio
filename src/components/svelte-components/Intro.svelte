<script>
  import socials from "../../data/socials.json";
  import BohrAtom from "./BohrAtom.svelte";

  // Self-hosted constellation art lives in /public; respect the site's base path.
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const constellation = `${base}/constellation.svg`;
</script>

<section class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 sm:pt-24">
  <!-- A single periodic-table element cell: atomic number 6 (Carbon). -->
  <div
    class="cell"
    role="group"
    aria-label="Periodic table cell for Jeo, atomic number 6, Software Engineer and Graphic Designer"
  >
    <div class="cell-top">
      <!-- Carbon (atomic number 6): 2 electrons in the first shell, 4 in the second. -->
      <span class="atomic-number" aria-hidden="true"><BohrAtom z={6} /></span>
      <p class="cell-role ibm-plex-mono-regular">Software Engineer — Graphic Designer</p>
    </div>

    <div class="shader" aria-hidden="true">
      <img src={constellation} alt="" width="848" height="848" />
    </div>

    <div class="cell-bottom">
      <h1
        class="font-syne font-extrabold leading-[0.88] tracking-tight text-white"
        style="font-size: clamp(4.5rem, 19vw, 11rem);"
      >
        Jeo
      </h1>

      <div class="bar"></div>

      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {#each socials as social (social.name)}
          <a
            href={social.link}
            target="_blank"
            rel="noopener noreferrer"
            class="group flex items-center gap-2 px-3 py-2 border border-white text-xs ibm-plex-mono-regular text-white hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black focus-visible:outline-none transition-colors duration-150 min-w-0"
          >
            <img class="social-icon h-4 w-4 object-contain flex-shrink-0" alt="" src={social.icon_name} />
            <span class="truncate">{social.name}</span>
          </a>
        {/each}
      </div>
    </div>
  </div>
</section>

<style>
  .cell {
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 100%;
    aspect-ratio: 1 / 1;
    /* On narrow screens the content can outgrow a square; let the cell grow instead of clipping. */
    min-height: fit-content;
    border: 8px solid var(--ink);
    background: var(--ground);
  }

  .cell-top,
  .cell-bottom {
    position: relative;
    z-index: 1;
  }

  .cell-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .atomic-number {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 4rem;
    height: 4rem;
    background: var(--ink);
    color: var(--ground);
    padding: 0.25rem;
    /* Ring strokes need more weight on the white tile than on black. */
    --bohr-ring-opacity: 0.85;
    --bohr-core-opacity: 0.9;
  }

  .cell-role {
    padding: 1rem;
    max-width: 16rem;
    text-align: right;
    font-size: var(--text-xs);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--muted-warm);
  }

  .shader {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
    opacity: 0.75;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 20%, black 50%, rgba(0, 0, 0, 0.3) 72%, transparent 90%);
    mask-image: linear-gradient(to bottom, transparent 0%, black 20%, black 50%, rgba(0, 0, 0, 0.3) 72%, transparent 90%);
  }

  /* Social icons and the constellation art are authored white. */
  .social-icon {
    filter: var(--icon-filter);
  }
  .group:hover .social-icon,
  .group:focus-visible .social-icon {
    filter: var(--icon-filter-hover);
  }

  .shader img {
    filter: var(--icon-filter);
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 50%;
  }

  .cell-bottom {
    padding: 0 1.25rem 1.25rem;
  }

  .bar {
    height: 4px;
    width: 6rem;
    background: var(--ink);
    margin: 1rem 0 1.25rem;
  }

  @media (min-width: 640px) {
    /* Keep the whole cell, bottom border included, inside the first screen: it stays
       square on tall viewports and only shortens when the window is shorter than it. */
    .cell {
      /* fit-content would resolve to the full square here and defeat the cap, so use a
         fixed floor that still holds the content. */
      min-height: 38rem;
      max-height: calc(100svh - 8rem);
    }
    .atomic-number {
      width: 6rem;
      height: 6rem;
      padding: 0.375rem;
    }

    .cell-role {
      padding: 1.5rem;
      max-width: none;
    }

    .cell-bottom {
      padding: 0 2.5rem 2.5rem;
    }

    .bar {
      margin: 1.5rem 0 2rem;
    }
  }
</style>
