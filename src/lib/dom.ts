/** Next keeps visited routes mounted but hidden, so an id can be in the document twice. This returns the one on screen's page. */
export function renderedElementById(id: string) {
  return [...document.querySelectorAll<HTMLElement>(`[id="${id}"]`)].find((element) => element.getClientRects().length > 0);
}

/** The router ignores a link to the hash that is already in the URL, so a repeat click has to do its own scrolling. */
export function scrollIfSameHash(hash: string) {
  if (window.location.hash !== hash) return;
  if (hash === "#top") window.scrollTo({ top: 0 });
  else renderedElementById(hash.slice(1))?.scrollIntoView();
}
