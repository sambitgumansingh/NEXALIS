// Try the other image host once, then show a placeholder
export function onImgError(e: { currentTarget: HTMLImageElement }) {
  const img = e.currentTarget;
  const raw = "raw.githubusercontent.com/akabab/superhero-api/0.3.0";
  const cdn = "cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0";
  if (!img.dataset.retried) {
    img.dataset.retried = "1";
    img.src = img.src.includes(raw) ? img.src.replace(raw, cdn) : img.src.replace(cdn, raw);
  } else if (!img.src.endsWith("/arc-reactor.png")) {
    img.src = "/arc-reactor.png";
  }
}
