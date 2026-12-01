"use client";

import { useEffect } from "react";

const SPEED = 1000;

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function animateScroll(end: number) {
  if (reducedMotion()) {
    window.scrollTo(0, end);
    return;
  }

  const start = window.scrollY;
  const distance = end - start;
  const started = performance.now();

  function frame(now: number) {
    const progress = Math.min((now - started) / SPEED, 1);
    const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    window.scrollTo(0, start + distance * ease);
    if (progress < 1) window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);
}

export default function SmoothScrollController() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      const isLocal = href.startsWith("#") || anchor.href.startsWith(`${window.location.href}#`);
      if (!isLocal) return;

      const rawTargetId = href.split("#")[1];
      if (!rawTargetId) return;

      let targetId = rawTargetId;
      try {
        targetId = decodeURIComponent(rawTargetId);
      } catch {
        targetId = rawTargetId;
      }

      const destination = document.getElementById(targetId);
      if (!destination) return;

      event.preventDefault();
      animateScroll(window.scrollY + destination.getBoundingClientRect().top);
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
