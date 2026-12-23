"use client";

import { lazy, Suspense, useEffect, useState } from "react";

const Particles = lazy(() => import("@/components/Particles"));

// Decoration only: load it after the page is idle, on wide screens with a fine
// pointer, and never when the visitor prefers reduced motion. Changing one of
// those later adds or removes it.
export default function ParticlesLoader() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const allowed = window.matchMedia(
      "(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const idle =
      window.requestIdleCallback ??
      ((callback: () => void) => window.setTimeout(callback, 1500));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    let handle = 0;
    const update = () => {
      cancel(handle);
      if (allowed.matches) handle = idle(() => setReady(true)) as number;
      else setReady(false);
    };
    update();
    allowed.addEventListener("change", update);
    return () => {
      cancel(handle);
      allowed.removeEventListener("change", update);
    };
  }, []);
  return (
    <div className="particles-layer" aria-hidden="true">
      {ready && (
        <Suspense fallback={null}>
          <Particles />
        </Suspense>
      )}
    </div>
  );
}
