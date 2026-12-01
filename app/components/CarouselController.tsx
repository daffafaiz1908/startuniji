"use client";

import { useEffect } from "react";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function duration(ms: number): number {
  return reducedMotion() ? 0 : ms;
}

function show(element: HTMLElement) {
  element.style.display = "block";
}

function hide(element: HTMLElement) {
  element.style.display = "none";
}

async function fadeIn(element: HTMLElement, ms: number) {
  const speed = duration(ms);
  show(element);
  element.style.opacity = "0";
  element.style.transition = `opacity ${speed}ms linear`;
  void element.offsetWidth;
  element.style.opacity = "1";
  await delay(speed);
}

async function fadeOut(element: HTMLElement, ms: number) {
  const speed = duration(ms);
  element.style.transition = `opacity ${speed}ms linear`;
  element.style.opacity = "0";
  await delay(speed);
}

function slidesIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.children).filter((child): child is HTMLElement => {
    return child instanceof HTMLElement && !child.id.endsWith("-color-overlay");
  });
}

function onlyFirst(slides: HTMLElement[]) {
  for (const [index, slide] of slides.entries()) {
    slide.style.top = "50%";
    slide.style.left = "50%";
    slide.style.transform = "translate(-50%, -50%)";
    slide.style.opacity = "1";
    slide.style.transition = "";
    if (index === 0) {
      show(slide);
    } else {
      hide(slide);
    }
  }
}

export default function CarouselController() {
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const manualContainer = document.getElementById("lp-pom-box-969");
    if (manualContainer) {
      let slides = slidesIn(manualContainer);
      let busy = false;
      onlyFirst(slides);

      async function cycle(direction: "left" | "right", button: HTMLElement) {
        if (busy || slides.length < 2) return;
        busy = true;
        button.setAttribute("aria-disabled", "true");

        const current = slides[0];
        const target = direction === "right" ? slides[1] : slides[slides.length - 1];

        await fadeIn(current, 500);
        await delay(duration(500));
        await fadeOut(current, 500);
        hide(current);
        await fadeIn(target, 500);

        slides =
          direction === "right"
            ? [...slides.slice(1), slides[0]]
            : [slides[slides.length - 1], ...slides.slice(0, -1)];

        busy = false;
        button.setAttribute("aria-disabled", "false");
        window.setTimeout(() => button.setAttribute("aria-disabled", "false"), duration(1500));
      }

      for (const [id, label, direction] of [
        ["lp-pom-button-972", "Slide sebelumnya", "left"],
        ["lp-pom-button-973", "Slide berikutnya", "right"],
      ] as const) {
        const button = document.getElementById(id);
        if (!button) continue;

        button.setAttribute("role", "button");
        button.setAttribute("tabindex", "0");
        button.setAttribute("aria-label", label);
        button.setAttribute("aria-disabled", "false");

        const onClick = (event: Event) => {
          event.preventDefault();
          if (button.getAttribute("aria-disabled") === "true") return;
          void cycle(direction, button);
        };

        const onKeyDown = (event: KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          onClick(event);
        };

        button.addEventListener("click", onClick);
        button.addEventListener("keydown", onKeyDown);
        cleanups.push(() => {
          button.removeEventListener("click", onClick);
          button.removeEventListener("keydown", onKeyDown);
        });
      }
    }

    const autoContainer = document.getElementById("lp-pom-box-986");
    if (autoContainer) {
      const autoSlides = slidesIn(autoContainer);
      onlyFirst(autoSlides);
      let running = true;

      async function autoCycle() {
        if (!running || autoSlides.length < 2) return;

        const current = autoSlides[0];
        const target = autoSlides[1];

        await fadeIn(current, 300);
        await delay(duration(5000));
        if (!running) return;

        await fadeOut(current, 300);
        hide(current);
        await fadeIn(target, 300);

        autoSlides.splice(0, autoSlides.length, ...autoSlides.slice(1), autoSlides[0]);

        if (running) void autoCycle();
      }

      if (!reducedMotion()) void autoCycle();

      cleanups.push(() => {
        running = false;
      });
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, []);

  return null;
}
