"use client";

import { useEffect } from "react";

export default function MapController() {
  useEffect(() => {
    const maps = Array.from(document.querySelectorAll<HTMLElement>(".embed-container.maps"));
    const cleanups: Array<() => void> = [];

    for (const map of maps) {
      const iframe = map.querySelector<HTMLIFrameElement>("iframe");
      if (!iframe) continue;

      iframe.style.pointerEvents = "none";

      const activate = () => {
        iframe.style.pointerEvents = "auto";
      };

      const deactivate = () => {
        iframe.style.pointerEvents = "none";
      };

      map.addEventListener("click", activate);
      map.addEventListener("mouseleave", deactivate);
      map.addEventListener("focusin", activate);
      map.addEventListener("focusout", deactivate);

      cleanups.push(() => {
        map.removeEventListener("click", activate);
        map.removeEventListener("mouseleave", deactivate);
        map.removeEventListener("focusin", activate);
        map.removeEventListener("focusout", deactivate);
      });
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, []);

  return null;
}
