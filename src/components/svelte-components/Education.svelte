<script>
  import education from "../../data/education.json";

  // "2nd Semester, A.Y. 2019 – 2020" ×3 → "2nd Semester · A.Y. 2019 – 2020, 2020 – 2021, 2021 – 2022"
  function groupSemesters(list = []) {
    const groups = new Map();
    for (const entry of list) {
      const match = entry.match(/^(.*?),\s*A\.Y\.\s*(.*)$/);
      const [label, years] = match ? [match[1], match[2]] : [entry, ""];
      if (!groups.has(label)) groups.set(label, []);
      if (years) groups.get(label).push(years);
    }
    return [...groups].map(([label, years]) => (years.length ? `${label} · A.Y. ${years.join(", ")}` : label));
  }

  // Positions on one line: "President A.Y. 2021 – 2022, 2022 – 2023"
  function positionLine(positions) {
    return Object.entries(positions)
      .map(([position, years]) => `${position} ${years.join(", ")}`)
      .join(" · ");
  }

  // Rows alternate their alignment down the page: left, right, centre, right, centre …
  const aligns = ["left", "right", "center", "right"];
</script>

<section class="edu border-t-2 border-white overflow-x-hidden">
  <!-- Cropped-type band: the section name is cut off by the bottom edge -->
  <div class="band" aria-hidden="false">
    <span class="stars"></span>
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative h-full">
      <h2 class="big font-extrabold font-syne leading-none">Education</h2>
    </div>
  </div>

  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-20">
    {#each education as edu (edu.degree)}
      <div class="row" style="text-align: left">
        <p class="text-xl sm:text-2xl font-extrabold font-syne leading-tight">
          {edu.institution} <span class="font-light text-gray-400">· {edu.duration}</span>
        </p>
        <p class="small">{edu.degree}</p>
      </div>

      {#if edu.awards?.length || edu.deansLister?.length}
        <div class="row" style="text-align: {aligns[1]}">
          {#if edu.awards?.length}
            <p class="text-xl sm:text-2xl font-extrabold font-syne leading-tight">{edu.awards.join(" · ")}</p>
          {/if}
          {#if edu.deansLister?.length}
            <p class="small">Dean's Lister · {groupSemesters(edu.deansLister).join(" · ")}</p>
          {/if}
        </div>
      {/if}

      {#each edu.organizations as org, i (org.name)}
        <div class="row" style="text-align: {aligns[(i + 2) % aligns.length]}">
          <p class="text-xl sm:text-2xl font-extrabold font-syne leading-tight">{org.name}</p>
          <p class="small">{positionLine(org.positions)}</p>
        </div>
      {/each}
    {/each}
  </div>
</section>

<style>
  .band {
    --fs: clamp(64px, 23vw, 300px);
    position: relative;
    height: var(--fs);
    overflow: hidden;
    background: var(--ink);
    color: var(--ground);
  }
  .big {
    position: absolute;
    left: 0.5rem;
    bottom: calc(var(--fs) * -0.17);
    margin: 0;
    font-size: var(--fs);
    letter-spacing: -0.06em;
    white-space: nowrap;
    color: var(--ground);
  }
  @media (min-width: 640px) {
    .big { left: 0; }
  }

  /* Stars on the white band: the site's white particles, inverted to black dots. */
  .stars {
    position: absolute;
    inset: 0;
    opacity: 0.55;
    background-image:
      radial-gradient(circle, var(--ground) 0 1px, transparent 1.5px),
      radial-gradient(circle, var(--ground) 0 1.5px, transparent 2px),
      radial-gradient(circle, var(--ground) 0 1px, transparent 1.5px);
    background-size: 137px 89px, 211px 173px, 97px 151px;
    background-position: 12px 20px, 80px 60px, 40px 110px;
  }

  .row {
    border-top: 1px solid var(--ink);
    padding: 0.875rem 0 1.5rem;
    min-height: 5.75rem;
  }
  .row:first-child { border-top: 0; }
  .small {
    margin-top: 0.125rem;
    font-size: var(--text-sm);
    color: var(--muted);
    line-height: 1.5;
  }
</style>
