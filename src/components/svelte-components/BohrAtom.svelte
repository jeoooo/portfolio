<script>
  import { electronShells } from "../../lib/electronShells.js";

  /**
   * Bohr model of an atom: a nucleus, one ring per electron shell, electrons on the rings.
   * Pass either an atomic number (`z`, shells looked up) or explicit `shells`.
   * Sized by its container (width: 100%); colour follows `currentColor`.
   * Ring contrast can be raised with --bohr-ring-opacity / --bohr-core-opacity (default 0.35 / 0.5).
   */
  let { z = 1, shells = undefined, label = undefined, animate = true } = $props();

  const counts = $derived(shells ?? electronShells(z));
  const total = $derived(counts.reduce((a, b) => a + b, 0));
  const description = $derived(
    label ?? `Bohr model with ${total} electron${total === 1 ? "" : "s"} in shells of ${counts.join(", ")}`
  );

  // Ring radii spread between an inner and outer radius of the 200x200 viewBox.
  const R_MIN = 30;
  const R_MAX = 92;
  const rings = $derived(
    counts.map((n, i) => {
      const r = counts.length > 1 ? R_MIN + (i * (R_MAX - R_MIN)) / (counts.length - 1) : R_MIN;
      const dots = Array.from({ length: n }, (_, k) => {
        const a = ((-90 + i * 37 + (k * 360) / n) * Math.PI) / 180;
        return { x: +(100 + r * Math.cos(a)).toFixed(1), y: +(100 + r * Math.sin(a)).toFixed(1) };
      });
      return { r: +r.toFixed(1), dots, duration: 14 + i * 9, reverse: i % 2 === 1 };
    })
  );
</script>

<svg class="bohr" class:animate viewBox="0 0 200 200" role="img" aria-label={description}>
  <circle cx="100" cy="100" r="9" fill="currentColor" />
  <circle cx="100" cy="100" r="14" fill="none" stroke="currentColor" style="stroke-opacity: var(--bohr-core-opacity, 0.5)" />
  {#each rings as ring, i (i)}
    <circle cx="100" cy="100" r={ring.r} fill="none" stroke="currentColor" style="stroke-opacity: var(--bohr-ring-opacity, 0.35)" />
    <g
      class="shell"
      class:reverse={ring.reverse}
      style="animation-duration:{ring.duration}s"
      fill="currentColor"
    >
      {#each ring.dots as dot}
        <circle cx={dot.x} cy={dot.y} r="3.4" />
      {/each}
    </g>
  {/each}
</svg>

<style>
  .bohr {
    display: block;
    width: 100%;
    height: auto;
    color: inherit;
  }
  .shell {
    transform-origin: 100px 100px;
  }
  .animate .shell {
    animation: orbit linear infinite;
  }
  .animate .shell.reverse {
    animation-direction: reverse;
  }
  @keyframes orbit {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .animate .shell {
      animation: none;
    }
  }
</style>
