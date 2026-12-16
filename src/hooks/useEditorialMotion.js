import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

// Limit the focus effect to short text. Photos and interactive blocks never blur.
export default function useEditorialMotion({ intro, blocks, images, route } = {}) {
  const root = useRef(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const select = (selector) => {
        if (!selector) return [];
        return selector === ":scope" ? [el] : [...el.querySelectorAll(selector)];
      };
      const small = window.matchMedia("(max-width: 767px)").matches;
      const lines = select(intro)
        .filter((node) => node.getClientRects().length)
        .sort((a, b) => (a.dataset.revealOrder || 0) - (b.dataset.revealOrder || 0));

      if (lines.length) {
        gsap.from(lines, {
          opacity: 0, y: small ? 10 : 16, filter: small ? "blur(3px)" : "blur(5px)",
          duration: 0.62, stagger: 0.065, ease: "power3.out",
          clearProps: "opacity,transform,filter",
        });
      }

      if ((!blocks && !images) || !("IntersectionObserver" in window)) return;
      const pending = new Map();
      const observer = new IntersectionObserver((entries) => {
        let index = 0;
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !pending.has(target)) continue;
          const tween = pending.get(target);
          observer.unobserve(target);

          // Only stagger elements arriving together, never the entire page.
          tween.delay(Math.min(index++, 3) * 0.055).restart(true);
        }
      }, { rootMargin: "0px 0px -32px" });

      function observe(node, from, to, clearProps) {
        const tween = gsap.fromTo(node, { opacity: 0, ...from }, {
          paused: true, immediateRender: true, ease: "power3.out", opacity: 1, ...to,
          clearProps,
          onComplete: () => pending.delete(node),
        });
        pending.set(node, tween);
        observer.observe(node);
      }
      for (const node of select(blocks)) {
        observe(node, { y: small ? 10 : 18 }, { y: 0, duration: 0.55 }, "opacity,transform");
      }
      for (const node of select(images)) {
        observe(node, { clipPath: "inset(5% 0% 9% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.78 }, "opacity,clipPath");
      }
      function showFocused(event) {
        for (const [node, tween] of pending) {
          if (node.contains(event.target)) {
            observer.unobserve(node);
            tween.progress(1).pause();
            pending.delete(node);
          }
        }
      }
      el.addEventListener("focusin", showFocused);
      return () => {
        observer.disconnect();
        el.removeEventListener("focusin", showFocused);
      };
    });
    return () => media.revert();
  }, [intro, blocks, images, route]);

  return root;
}
