"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function CinematicMotion({ children }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return undefined;

    const context = gsap.context(() => {
      const select = gsap.utils.selector(root);
      const heroWords = select("[data-hero-word]");
      const heroVisual = select("[data-hero-parallax]")[0];
      const cleanup = [];

      const heroTimeline = gsap.timeline({ defaults: { ease: "power4.out" } });
      heroTimeline
        .fromTo(select("[data-hero-kicker]"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .75 })
        .fromTo(heroWords, { opacity: 0, yPercent: 120, rotateX: -45 }, { opacity: 1, yPercent: 0, rotateX: 0, duration: 1.1, stagger: .09, transformOrigin: "50% 100%", ease: "power4.out" }, "-=.35")
        .fromTo(select("[data-hero-copy]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8 }, "-=.55")
        .fromTo(select("[data-hero-actions]"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .7 }, "-=.5")
        .fromTo(select("[data-hero-visual]"), { opacity: 0, scale: .88, rotateY: 8 }, { opacity: 1, scale: 1, rotateY: 0, duration: 1.35, ease: "expo.out" }, "-=1");

      select("[data-reveal]").forEach((element) => {
        gsap.fromTo(element, { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 84%", once: true } });
      });

      select("[data-clip-reveal]").forEach((element) => {
        gsap.fromTo(element, { clipPath: "inset(0 100% 0 0)", scale: 1.08 }, { clipPath: "inset(0 0% 0 0)", scale: 1, duration: 1.25, ease: "power3.inOut", scrollTrigger: { trigger: element, start: "top 78%", once: true } });
      });

      select("[data-parallax]").forEach((element) => {
        gsap.to(element, { yPercent: -10, ease: "none", scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: true } });
      });

      if (window.matchMedia("(min-width: 1024px)").matches) {
        select("[data-story-pin]").forEach((element) => {
          ScrollTrigger.create({ trigger: element.closest("section") || element, pin: element, start: "top 18%", end: "bottom 72%", pinSpacing: false, invalidateOnRefresh: true });
        });
      }

      select("[data-section-bg]").forEach((section) => {
        gsap.fromTo(section, { backgroundColor: "#f7f7fb" }, { backgroundColor: "#f0edff", duration: 1, scrollTrigger: { trigger: section, start: "top 75%", end: "bottom 25%", scrub: true } });
      });

      select("[data-tilt]").forEach((card) => {
        const onMove = (event) => {
          const bounds = card.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - .5;
          const y = (event.clientY - bounds.top) / bounds.height - .5;
          gsap.to(card, { rotateY: x * 7, rotateX: y * -7, transformPerspective: 900, duration: .35, ease: "power2.out" });
        };
        const onLeave = () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: .65, ease: "elastic.out(1, .5)" });
        card.addEventListener("pointermove", onMove);
        card.addEventListener("pointerleave", onLeave);
        cleanup.push(() => { card.removeEventListener("pointermove", onMove); card.removeEventListener("pointerleave", onLeave); });
      });

      if (heroVisual && window.matchMedia("(min-width: 1024px)").matches) {
        const onPointerMove = (event) => {
          const x = (event.clientX / window.innerWidth - .5) * 2;
          const y = (event.clientY / window.innerHeight - .5) * 2;
          gsap.to(heroVisual, { x: x * 8, y: y * 8, rotateY: x * 2.5, rotateX: y * -2.5, duration: .8, ease: "power3.out" });
        };
        const onPointerLeave = () => gsap.to(heroVisual, { x: 0, y: 0, rotateY: 0, rotateX: 0, duration: 1, ease: "power3.out" });
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerleave", onPointerLeave);
        cleanup.push(() => { window.removeEventListener("pointermove", onPointerMove); window.removeEventListener("pointerleave", onPointerLeave); });
      }

      return () => cleanup.forEach((remove) => remove());
    }, root);

    return () => context.revert();
  }, []);

  return <div ref={root}>{children}</div>;
}
