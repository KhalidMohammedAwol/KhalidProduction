"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { scrollPageToTop } from "../../lib/page-scroll";

// Framer's enter mask uses angle + 90 degrees, with a 30% soft edge.
// Mask the incoming snapshot so the previous page remains visible beneath it.
const transitionStyles = `
@property --page-wipe-progress {
  syntax: '<number>';
  initial-value: 0;
  inherits: false;
}
::view-transition-group(root) { animation-duration: .8s; }
::view-transition-old(root), ::view-transition-new(root) {
  mix-blend-mode: normal;
  backface-visibility: hidden;
}
::view-transition-old(root) { animation: none; }
::view-transition-new(root) {
  animation: reveal-page .8s cubic-bezier(.27, 0, .51, 1) both;
  mask-image: linear-gradient(410deg,
    black calc(-30% + 130% * var(--page-wipe-progress)),
    transparent calc(130% * var(--page-wipe-progress)));
  -webkit-mask-image: linear-gradient(410deg,
    black calc(-30% + 130% * var(--page-wipe-progress)),
    transparent calc(130% * var(--page-wipe-progress)));
}
@keyframes reveal-page {
  from { --page-wipe-progress: 0; }
  to { --page-wipe-progress: 1; }
}
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(root), ::view-transition-old(root), ::view-transition-new(root) {
    animation: none !important;
    mask-image: none;
    -webkit-mask-image: none;
  }
}
`;

interface PageViewTransition {
  finished: Promise<void>;
  ready: Promise<void>;
  skipTransition(): void;
}

type TransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void>) => PageViewTransition;
};

export function PageTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const pending = useRef<(() => void) | null>(null);
  const active = useRef<PageViewTransition | null>(null);
  const currentPath = useRef(pathname);
  const resetScrollOnCommit = useRef(false);

  // Resolve only when React has committed the destination, before its paint.
  useLayoutEffect(() => {
    if (currentPath.current !== pathname && resetScrollOnCommit.current) {
      resetScrollOnCommit.current = false;
      scrollPageToTop();
    }
    currentPath.current = pathname;
    pending.current?.();
  }, [pathname]);

  useEffect(() => {
    const documentWithTransitions = document as TransitionDocument;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let navigationId = 0;

    const finishPending = () => {
      pending.current?.();
      pending.current = null;
      clearTimeout(timeout);
    };

    const navigate = (update: () => void) => {
      const id = ++navigationId;
      finishPending();
      active.current?.skipTransition();
      if (!documentWithTransitions.startViewTransition || reducedMotion.matches) {
        update();
        return;
      }
      const transition = documentWithTransitions.startViewTransition(() =>
        new Promise<void>((resolve) => {
          if (id !== navigationId) {
            resolve();
            return;
          }
          pending.current = () => {
            clearTimeout(timeout);
            pending.current = null;
            resolve();
          };
          // A failed/cancelled navigation must never leave the viewport frozen.
          timeout = setTimeout(() => {
            transition.skipTransition();
            finishPending();
          }, 4000);
          update();
        }),
      );
      active.current = transition;
      void transition.ready.catch(() => {});
      void transition.finished.catch(() => {}).finally(() => {
        if (active.current === transition) active.current = null;
      });
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
      const destination = new URL(anchor.href, location.href);
      // Preserve hash/query-only, external and admin navigation semantics.
      if (destination.origin !== location.origin || destination.pathname === location.pathname || destination.pathname.startsWith("/update-tool")) return;
      event.preventDefault();
      navigate(() => {
        // Reset before capturing the incoming page; leave hash targets to Next.
        resetScrollOnCommit.current = !destination.hash;
        router.push(destination.pathname + destination.search + destination.hash);
      });
    };

    // Capture before the router handles popstate; Next retains scroll restoration.
    const onPopState = () => {
      resetScrollOnCommit.current = false;
      if (location.pathname !== currentPath.current) {
        navigate(() => {
          // History may commit while the browser captures the old snapshot.
          if (location.pathname === currentPath.current) finishPending();
        });
      }
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState, true);
      navigationId++;
      finishPending();
      active.current?.skipTransition();
    };
  }, [router]);

  return <style>{transitionStyles}</style>;
}
