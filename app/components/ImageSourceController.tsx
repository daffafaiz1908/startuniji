"use client";

import { useEffect } from "react";

function sourceList(img: HTMLImageElement, prefix: string): string {
  const candidates: Array<[string, string]> = [];

  for (const density of ["1x", "2x", "3x"]) {
    const value = img.getAttribute(`${prefix}-${density}`);
    if (value) candidates.push([value, density]);
  }

  return candidates.map(([value, density]) => `${value} ${density}`).join(", ");
}

export default function ImageSourceController() {
  useEffect(() => {
    const root = document.getElementById("lp-pom-root");
    if (!root) return;

    const media = window.matchMedia("(max-width: 600px)");
    const rootElement: HTMLElement = root;

    function updateImages() {
      const images = Array.from(rootElement.querySelectorAll<HTMLImageElement>("img"));
      const density = Math.min(3, Math.max(1, Math.ceil(window.devicePixelRatio || 1)));
      const prefix = media.matches ? "data-src-mobile" : "data-src-desktop";

      for (const img of images) {
        const chosen =
          img.getAttribute(`${prefix}-${density}x`) ??
          img.getAttribute(`${prefix}-1x`) ??
          img.getAttribute(`${prefix}-2x`) ??
          img.getAttribute(`${prefix}-3x`);

        const srcset = sourceList(img, prefix);
        if (srcset) {
          img.setAttribute("srcset", srcset);
        }

        if (chosen) {
          img.setAttribute("src", chosen);
        } else if (!img.getAttribute("src")) {
          const fallback =
            img.getAttribute("data-src-mobile-1x") ??
            img.getAttribute("data-src-desktop-1x") ??
            img.getAttribute("data-src-mobile-2x") ??
            img.getAttribute("data-src-desktop-2x");

          if (fallback) img.setAttribute("src", fallback);
        }
      }
    }

    updateImages();
    window.addEventListener("resize", updateImages);
    window.addEventListener("orientationchange", updateImages);
    media.addEventListener("change", updateImages);

    return () => {
      window.removeEventListener("resize", updateImages);
      window.removeEventListener("orientationchange", updateImages);
      media.removeEventListener("change", updateImages);
    };
  }, []);

  return null;
}
