"use client";

import { useEffect, useState } from "react";

export interface VideoPolicy {
  motionEnabled: boolean;
  reducedMotion: boolean;
  dataSaving: boolean;
}

interface NetworkConnectionLike {
  saveData?: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

type NavigatorWithConnection = Navigator & {
  connection?: NetworkConnectionLike;
};

const INITIAL_POLICY: VideoPolicy = {
  motionEnabled: false,
  reducedMotion: false,
  dataSaving: false,
};

export function useVideoPolicy(): VideoPolicy {
  const [policy, setPolicy] = useState<VideoPolicy>(INITIAL_POLICY);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as NavigatorWithConnection).connection;

    const read = () => {
      const reducedMotion = reducedQuery.matches;
      const dataSaving = connection?.saveData === true;
      setPolicy({
        reducedMotion,
        dataSaving,
        motionEnabled: !reducedMotion && !dataSaving,
      });
    };

    read();

    reducedQuery.addEventListener("change", read);
    document.addEventListener("visibilitychange", read);
    connection?.addEventListener?.("change", read);

    return () => {
      reducedQuery.removeEventListener("change", read);
      document.removeEventListener("visibilitychange", read);
      connection?.removeEventListener?.("change", read);
    };
  }, []);

  return policy;
}
