interface PageScrollController {
  resize(): void;
  scrollTo(target: number, options: { immediate: boolean; force: boolean }): void;
}

let controller: PageScrollController | null = null;

export function registerPageScroll(next: PageScrollController): () => void {
  controller = next;
  return () => {
    if (controller === next) controller = null;
  };
}

export function scrollPageToTop(): void {
  // Reset Lenis's target as well as the browser position, cancelling old momentum.
  controller?.resize();
  controller?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}
