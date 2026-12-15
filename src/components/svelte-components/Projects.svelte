<script>
  import ElementChips from "./ElementChips.svelte";
  import projects from "../../data/projects.json";
  import table from "../../data/periodicTable.json";

  const byName = new Map(table.elements.map((e) => [e.name, e]));
  const shown = projects.filter((p) => p.shown !== false);

  // Small symbol chips for the closed header, in ascending atomic number like the cells.
  const symbols = (names) =>
    names
      .map((n) => byName.get(n))
      .filter(Boolean)
      .sort((a, b) => a.z - b.z);

  // "**bold**" markers in highlights become <b>.
  const parts = (text) => text.split("**").map((t, i) => ({ t, bold: i % 2 === 1 }));

  // github.com/user/repo, without the scheme.
  const label = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
</script>

<section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 border-t-2 border-white">
  <h2 class="font-extrabold font-syne uppercase mb-8 sm:mb-12 leading-none" style="font-size: clamp(2rem, 8vw, 3.75rem);">Projects</h2>

  <div class="list">
    {#each shown as project, i (project.title)}
      <details class="acc" open={i < 2}>
        <summary>
          <span class="box" aria-hidden="true"></span>
          <span class="no ibm-plex-mono-regular">{String(i + 1).padStart(2, "0")}</span>
          <span class="head">
            <span class="title font-syne">{project.title}</span>
            <span class="pitch">{project.pitch ?? project.description.short_description}</span>
            {#if project.badges?.length}
              <span class="badges">
                {#each project.badges as badge (badge.label)}
                  <span class="badge" class:solid={badge.solid} class:dashed={badge.dashed} class:plain={badge.plain}>{badge.label}</span>
                {/each}
              </span>
            {/if}
          </span>
          <span class="syms" aria-hidden="true">
            {#each symbols(project.elements) as el (el.z)}<i>{el.symbol}</i>{/each}
          </span>
        </summary>

        <div class="body">
          <div>
            <h4>Description</h4>
            <p class="desc">{project.summary ?? project.description.long_description}</p>

            {#if project.highlights?.length}
              <h4 class="mt">Highlights</h4>
              <ul>
                {#each project.highlights as line (line)}
                  <li>{#each parts(line) as p}{#if p.bold}<b>{p.t}</b>{:else}{p.t}{/if}{/each}</li>
                {/each}
              </ul>
            {/if}
          </div>

          <div>
            <h4>Stack</h4>
            <ElementChips names={project.elements} />

            {#if project.websiteLink}
              <a class="src" href={project.websiteLink} target="_blank" rel="noopener noreferrer">
                <span>{label(project.websiteLink)}</span><span aria-hidden="true">↗</span>
              </a>
            {:else}
              <p class="src off"><span>No public link yet</span><span aria-hidden="true">—</span></p>
            {/if}
          </div>
        </div>
      </details>
    {/each}
  </div>
</section>

<style>
  .list { display: grid; gap: 0.625rem; }

  .acc { border: 1px solid var(--ink); }
  summary {
    list-style: none;
    display: grid;
    grid-template-columns: 20px auto 1fr auto;
    gap: 0.875rem;
    align-items: start;
    padding: 1rem 1.25rem;
    cursor: pointer;
    user-select: none;
  }
  summary::-webkit-details-marker { display: none; }
  summary:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }

  .no { color: var(--muted); font-size: var(--text-xs); padding-top: 0.5rem; }
  .head { display: block; min-width: 0; }
  .title { display: block; font-size: var(--text-2xl); font-weight: 800; line-height: 1.1; }
  .pitch { display: block; margin-top: 2px; color: var(--muted); font-size: var(--text-sm); }

  /* Plus / minus box, same as the Awards accordions */
  .box {
    position: relative;
    width: 20px;
    height: 20px;
    margin-top: 0.25rem;
    border: 1.5px solid var(--ink);
    transition: background 0.15s;
  }
  .box::before,
  .box::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    background: var(--ink);
    transition: transform 0.2s, background 0.15s;
  }
  .box::before { width: 10px; height: 1.5px; margin: -0.75px 0 0 -5px; }
  .box::after { width: 1.5px; height: 10px; margin: -5px 0 0 -0.75px; }
  details[open] .box::after { transform: scaleY(0); }
  summary:hover .box { background: var(--ink); }
  summary:hover .box::before,
  summary:hover .box::after { background: var(--ground); }
  @media (prefers-reduced-motion: reduce) {
    .box, .box::before, .box::after { transition: none; }
  }

  /* Badges: status is solid, caveats are dashed, the rest are outlined */
  .badges { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-top: 0.5rem; }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 0.3125rem;
    height: 22px;
    padding: 0 0.5625rem;
    border: 1px solid var(--ink);
    border-radius: 999px;
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .badge.solid { background: var(--ink); color: var(--ground); font-weight: 700; }
  .badge.solid:not(.plain)::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--ground); }
  .badge.dashed { border-style: dashed; }
  .badge.dashed::before { content: ""; width: 6px; height: 6px; border-radius: 50%; border: 1px solid var(--ink); }

  /* Symbol chips in the closed header */
  .syms { display: none; gap: 4px; }
  .syms i {
    font-style: normal;
    min-width: 34px;
    height: 30px;
    padding: 0 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1.5px solid var(--ink);
    font-size: 12px;
    font-weight: 800;
  }
  details[open] .syms { opacity: 0.35; }
  @media (min-width: 900px) { .syms { display: flex; } }

  /* Body */
  .body {
    display: grid;
    gap: 1.5rem;
    padding: 1.125rem 1.25rem 1.5rem;
    border-top: 1px solid color-mix(in srgb, var(--ink) 20%, transparent);
  }
  @media (min-width: 900px) {
    .body { grid-template-columns: 1fr minmax(0, 24rem); gap: 2.25rem; padding-left: 4.25rem; }
  }
  h4 {
    font-size: var(--text-xs);
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin-bottom: 0.3125rem;
  }
  h4.mt { margin-top: 1rem; }
  .desc { font-size: var(--text-base); line-height: 1.5; max-width: 40rem; }
  ul { list-style: none; padding: 0; margin: 0; max-width: 40rem; }
  li { position: relative; padding: 3px 0 3px 1.125rem; color: var(--muted); font-size: var(--text-sm); }
  li::before { content: ""; position: absolute; left: 0; top: 0.6rem; width: 7px; height: 7px; background: var(--ink); }
  li b { color: var(--ink); font-weight: 700; }

  /* Source link */
  .src {
    display: flex;
    justify-content: space-between;
    gap: 0.75rem;
    margin-top: 0.875rem;
    padding: 0.5625rem 0.75rem;
    border: 1px solid var(--ink);
    font-size: var(--text-xs);
    overflow-wrap: anywhere;
  }
  a.src:hover { background: var(--ink); color: var(--ground); }
  .src.off { border-color: color-mix(in srgb, var(--ink) 20%, transparent); color: var(--muted); }
</style>
