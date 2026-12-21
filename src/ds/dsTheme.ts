// src/ds/dsTheme.ts
// CSS custom-property tokens for DS accents. Drop these into the host's index.css
// (in :root) so the DS kit matches the venture's visual language without the host
// having to rewrite its Tailwind config.
//
// Usage: paste the CSS from `DS_THEME_CSS` into src/index.css, or inject at runtime
// with injectDSTheme().

export const DS_THEME_CSS = `
:root {
  --ds-ink: #0b0d12;
  --ds-ink-dim: #556076;
  --ds-accent: #003D6B;       /* GeoVille / DS deep blue, also CanvasForge */
  --ds-accent-2: #7ad3ff;
  --ds-good: #1a8f5f;
  --ds-warn: #b5881a;
  --ds-bad: #c23b4c;
  --ds-border: #e5e7eb;
  --ds-bg: #ffffff;
}
`;

export function injectDSTheme(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById("ds-theme")) return;
  const style = document.createElement("style");
  style.id = "ds-theme";
  style.textContent = DS_THEME_CSS;
  document.head.appendChild(style);
}
