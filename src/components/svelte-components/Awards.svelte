<script>
  import awards from "../../data/awards.json";
  import Icon from "./Icon.svelte";

  // Conferences & seminars, grouped by year (the data is already newest first).
  const confByYear = [];
  for (const item of awards.conferencesSeminars) {
    const last = confByYear[confByYear.length - 1];
    if (last && last.year === item.year) last.items.push(item);
    else confByYear.push({ year: item.year, items: [item] });
  }

  // Role icon for the conferences list: attendance is muted, active roles are bright.
  const roleIcon = { Presenter: "presentation", Speaker: "microphone", Attendee: "ticket" };

  // Half-circle geometry strip: a = quarter-circle (corner), h = half-circle, s = square.
  // Tones: default white, m = grey, r = rule grey.
  const pattern = [
    "a", "d", "h m", "s r", "b", "c", "s m", "a",
    "s m", "b", "c", "a", "h", "d r", "b", "h m",
  ];
</script>

<section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 border-t-2 border-white">
  <div class="pat" aria-hidden="true">
    {#each pattern as shape, i (i)}<i class={shape}></i>{/each}
  </div>

  <h2 class="font-extrabold font-syne uppercase mt-8 mb-8 sm:mb-12 leading-none" style="font-size: clamp(2rem, 8vw, 3.75rem);">Awards &amp; Certs</h2>

  <div class="grid lg:grid-cols-2 gap-x-12 gap-y-6 items-stretch">
    <!-- Awards -->
    <details class="acc" open>
      <summary>
        <span class="box" aria-hidden="true"></span>
        <Icon name="trophy" size={16} />
        <span>Awards</span>
        <span class="count">{awards.awards.length}</span>
      </summary>
      <div class="rows">
        {#each awards.awards as item (item.event + item.role)}
          <div class="row">
            <span class="when">{item.year}</span>
            <span>
              <b class="role">{item.role}</b>
              {item.event}
              {#if item.detail}<em>{item.detail}</em>{/if}
            </span>
          </div>
        {/each}
      </div>
    </details>

    <!-- Volunteering -->
    <details class="acc" open>
      <summary>
        <span class="box" aria-hidden="true"></span>
        <Icon name="heart-handshake" size={16} />
        <span>Volunteering</span>
        <span class="count">{awards.volunteering.length}</span>
      </summary>
      <div class="rows">
        {#each awards.volunteering as item (item.event + item.period)}
          <div class="row">
            <span class="when">
              {item.period}
              {#if item.ongoing}<span class="ongoing">Ongoing</span>{/if}
            </span>
            <span>
              <b class="role">{item.role}</b>
              {item.event}
              {#if item.detail}<em>{item.detail}</em>{/if}
            </span>
          </div>
        {/each}
      </div>
    </details>

    <!-- Talks -->
    <details class="acc">
      <summary>
        <span class="box" aria-hidden="true"></span>
        <Icon name="microphone" size={16} />
        <span>Talks</span>
        <span class="count">{awards.talks.length}</span>
      </summary>
      <div class="rows">
        {#each awards.talks as talk (talk.event)}
          <div class="row">
            <span class="when">{talk.date}</span>
            <span>
              <b class="role">{talk.role}</b>
              <a href={talk.url} target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">{talk.event}</a>
              <em>{talk.organizer}</em>
            </span>
          </div>
        {/each}
      </div>
    </details>

    <!-- Conferences & Seminars: grouped by year, one line per event, role shown by icon -->
    <details class="acc">
      <summary>
        <span class="box" aria-hidden="true"></span>
        <Icon name="presentation" size={16} />
        <span>Conferences &amp; Seminars</span>
        <span class="count">{awards.conferencesSeminars.length}</span>
      </summary>
      <div class="rows">
        {#each confByYear as group (group.year)}
          <div class="year">
            <span class="when yr">{group.year}</span>
            <ul>
              {#each group.items as item (item.event)}
                <li class="ev" class:active={item.role !== "Attendee"}>
                  <span class="ico" title={item.role}><Icon name={roleIcon[item.role]} size={14} /></span>
                  <span class="sr-only">{item.role}: </span>
                  <span>{item.event}</span>
                </li>
              {/each}
            </ul>
          </div>
        {/each}
        <p class="legend">
          <span><Icon name="presentation" size={12} /> Presenter</span>
          <span><Icon name="microphone" size={12} /> Speaker</span>
          <span><Icon name="ticket" size={12} /> Attendee</span>
        </p>
      </div>
    </details>
  </div>
</section>

<style>
  /* ── Half-circle geometry strip ───────────────────────── */
  .pat {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    border: 1px solid color-mix(in srgb, var(--ink) 20%, transparent);
  }
  .pat i {
    display: block;
    aspect-ratio: 1;
    position: relative;
    overflow: hidden;
  }
  .pat i::before {
    content: "";
    position: absolute;
    background: var(--ink);
  }
  .pat .a::before { width: 200%; height: 200%; border-radius: 50%; left: -100%; top: -100%; }
  .pat .b::before { width: 200%; height: 200%; border-radius: 50%; right: -100%; top: -100%; }
  .pat .c::before { width: 200%; height: 200%; border-radius: 50%; left: -100%; bottom: -100%; }
  .pat .d::before { width: 200%; height: 200%; border-radius: 50%; right: -100%; bottom: -100%; }
  .pat .h::before { width: 100%; height: 50%; border-radius: 999px 999px 0 0; left: 0; top: 0; }
  .pat .s::before { inset: 0; }
  .pat .m::before { background: var(--muted-warm); }
  .pat .r::before { background: var(--rule); }

  /* ── Accordion ────────────────────────────────────────── */
  .acc {
    border-top: 2px solid var(--ink);
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 20%, transparent);
    font-size: var(--text-sm);
  }
  summary {
    list-style: none;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.875rem 0;
    cursor: pointer;
    user-select: none;
    font-size: var(--text-xs);
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--ink);
  }
  summary::-webkit-details-marker { display: none; }
  summary:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
  .count { margin-left: auto; color: var(--muted); }

  /* Plus / minus box */
  .box {
    position: relative;
    width: 20px;
    height: 20px;
    flex: none;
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

  .rows { padding-bottom: 0.75rem; }

  /* ── Rows: date column + role / event ─────────────────── */
  .row {
    display: grid;
    grid-template-columns: 5.5rem 1fr;
    gap: 0.75rem;
    padding: 0.625rem 0;
    border-top: 1px solid color-mix(in srgb, var(--ink) 20%, transparent);
    font-size: var(--text-sm);
    line-height: 1.4;
  }
  .when {
    font-size: var(--text-xs);
    letter-spacing: 0.05em;
    color: var(--ink);
    padding-top: 2px;
    line-height: 1.35;
  }
  .role { display: block; font-weight: 700; font-size: var(--text-base); }
  em { display: block; font-style: normal; color: var(--muted); font-size: var(--text-xs); }
  .ongoing {
    display: block;
    width: fit-content;
    margin-top: 4px;
    background: var(--ink);
    color: var(--ground);
    padding: 1px 5px;
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  /* ── Conferences & Seminars: year groups ──────────────── */
  .year {
    display: grid;
    grid-template-columns: 5.5rem 1fr;
    gap: 0.75rem;
    padding: 0.625rem 0;
    border-top: 1px solid color-mix(in srgb, var(--ink) 20%, transparent);
  }
  .yr { padding-top: 4px; }
  .ev {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    padding: 3px 0;
    line-height: 1.3;
    color: var(--muted);
  }
  .ev.active { color: var(--ink); font-weight: 700; }
  .ev .ico { margin-top: 2px; }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin-top: 0.25rem;
    padding-top: 0.625rem;
    border-top: 1px solid color-mix(in srgb, var(--ink) 20%, transparent);
    font-size: var(--text-xs);
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--muted);
    line-height: 1.4;
  }
  .legend span { display: inline-flex; align-items: center; gap: 0.375rem; }
</style>
