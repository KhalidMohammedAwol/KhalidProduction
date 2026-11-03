"use client";

import { useEffect } from "react";

export function RetireExportWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        if (registrations.length === 0) return;
        return navigator.serviceWorker.register("/f2c-sw.js", { scope: "/" });
      })
      .catch(() => {
        // Rendering the site must not depend on service-worker availability.
      });
  }, []);

  return null;
}
