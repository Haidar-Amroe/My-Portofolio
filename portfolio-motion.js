/* Progressive animation layer for the existing vanilla JS portfolio.
 * GSAP is local; Lenis is optional and loaded only on desktop.
 * Without either library, the original CSS/native scrolling stays functional.
 */
(() => {
  "use strict";

  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const smoothDesktop = matchMedia(
    "(min-width: 781px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
  );
  const main = document.querySelector(".page-main");
  const animatedCards = new Set();
  const dialogs = new WeakSet();
  const activeDialogs = new Set();
  let lenis = null;
  let lenisRequested = false;

  const hasGSAP = () =>
    !reduced.matches && typeof window.gsap?.fromTo === "function";

  function clearMotion(element) {
    element?.classList.remove("motion-tween");
    if (element) {
      element.style.removeProperty("opacity");
      element.style.removeProperty("transform");
    }
  }

  function syncEngine() {
    if (hasGSAP()) root.dataset.motionEngine = "gsap";
    else delete root.dataset.motionEngine;
  }

  function enterPage() {
    if (!hasGSAP() || !main) return;
    // Avoid replaying a whole-page entrance on a restored back/forward visit.
    if (performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;
    const gsap = window.gsap;
    main.classList.add("motion-tween");
    gsap.fromTo(
      main,
      { opacity: 0, y: 12 },
      {
        opacity: 1, y: 0, duration: 0.48, ease: "power3.out",
        overwrite: "auto",
        clearProps: "opacity,transform",
        onComplete: () => clearMotion(main),
        onInterrupt: () => clearMotion(main),
      }
    );
  }

  function leavePage(redirect) {
    if (!hasGSAP() || !main) return false;
    const gsap = window.gsap;
    let finished = false;
    let timer;
    const done = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      redirect();
    };
    gsap.killTweensOf(main);
    main.classList.add("motion-tween");
    // The timer also works if the tab becomes hidden mid-transition.
    timer = setTimeout(done, 360);
    gsap.to(main, {
      opacity: 0, y: 8, duration: 0.20, ease: "power2.in",
      overwrite: "auto", onComplete: done,
    });
    return true;
  }

  function resetPage() {
    if (!main) return;
    window.gsap?.killTweensOf(main);
    clearMotion(main);
  }

  function revealCard(card, delay = 0) {
    if (!hasGSAP() || !card || card.hidden) return false;
    const gsap = window.gsap;
    card.classList.remove("reveal-pending", "reveal-in");
    card.classList.add("motion-tween");
    animatedCards.add(card);
    const done = () => {
      animatedCards.delete(card);
      clearMotion(card);
    };
    gsap.fromTo(card, { opacity: 0, y: 13 }, {
      opacity: 1, y: 0, duration: 0.46, delay, ease: "power3.out",
      overwrite: "auto", clearProps: "opacity,transform",
      onComplete: done, onInterrupt: done,
    });
    return true;
  }

  function finishCardReveal(card) {
    if (!animatedCards.has(card)) return;
    window.gsap?.killTweensOf(card);
    animatedCards.delete(card);
    clearMotion(card);
  }

  function animateDialog(dialog) {
    if (!hasGSAP() || !dialog?.open) return false;
    const gsap = window.gsap;
    gsap.killTweensOf(dialog);
    dialog.classList.add("motion-dialog", "motion-tween");
    activeDialogs.add(dialog);
    if (!dialogs.has(dialog)) {
      dialogs.add(dialog);
      dialog.addEventListener("close", () => {
        window.gsap?.killTweensOf(dialog);
        dialog.classList.remove("motion-dialog");
        activeDialogs.delete(dialog);
        clearMotion(dialog);
      });
    }
    const sheet = dialog.id === "case-dialog" && matchMedia("(max-width: 780px)").matches;
    gsap.fromTo(dialog, { opacity: 0, y: sheet ? 28 : 9, scale: sheet ? 1 : 0.985 }, {
      opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "power2.out",
      overwrite: "auto", clearProps: "opacity,transform",
      onComplete: () => clearMotion(dialog),
      onInterrupt: () => clearMotion(dialog),
    });
    return true;
  }

  // Preserve native dialog focus/ Escape semantics; delay only deliberate dismissal.
  const closingDialogs = new WeakMap();
  function closeDialog(dialog) {
    if (!dialog?.open) return false;
    if (closingDialogs.has(dialog)) return true;
    if (reduced.matches || typeof dialog.animate !== "function") return false;
    window.gsap?.killTweensOf(dialog);
    clearMotion(dialog);
    const sheet = dialog.id === "case-dialog" && matchMedia("(max-width: 780px)").matches;
    const token = {};
    closingDialogs.set(dialog, token);
    dialog.classList.add("dialog-closing");
    let animation, timer;
    const finish = () => {
      if (closingDialogs.get(dialog) !== token) return;
      closingDialogs.delete(dialog);
      clearTimeout(timer);
      animation?.cancel();
      dialog.classList.remove("dialog-closing");
      if (dialog.open) dialog.close();
    };
    try {
      animation = dialog.animate(
        [{ opacity: 1, transform: "none" },
         { opacity: 0, transform: sheet ? "translateY(32px)" : "translateY(8px) scale(.985)" }],
        { duration: 240, easing: "cubic-bezier(.4,0,1,1)", fill: "both" },
      );
      animation.finished.then(finish, finish);
      timer = setTimeout(finish, 290);
    } catch (_) { finish(); }
    return true;
  }

  function destroyLenis() {
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
  }

  function syncLenis() {
    if (!smoothDesktop.matches) {
      destroyLenis();
      return;
    }
    if (lenis) return;
    if (typeof window.Lenis === "function") {
      try {
        lenis = new window.Lenis({
          autoRaf: true,
          smoothWheel: true,
          syncTouch: false,
          lerp: 0.12,
          anchors: false,
          prevent: (node) => Boolean(node.matches?.(
            ".terminal-output, .med-list, .palette-list, .filters, .nav-links, dialog, [data-lenis-prevent]"
          )),
          virtualScroll: ({ event }) =>
            !event.shiftKey &&
            !document.querySelector("dialog[open]") &&
            !root.classList.contains("page-leaving"),
        });
      } catch (error) {
        console.warn("Lenis unavailable; using native scrolling.", error);
        destroyLenis();
      }
      return;
    }
    if (lenisRequested) return;
    lenisRequested = true;
    // Do not block the terminal, navigation, or first paint on a CDN request.
    const script = document.createElement("script");
    script.src = "https://unpkg.com/lenis@1.3.32/dist/lenis.min.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.addEventListener("load", syncLenis, { once: true });
    script.addEventListener("error", () => {
      console.warn("Lenis CDN unavailable; native scrolling remains enabled.");
    }, { once: true });
    document.head.append(script);
  }

  function scrollTo(target) {
    if (!lenis || !smoothDesktop.matches) return false;
    const offset = typeof target === "number"
      ? 0
      : -(document.querySelector(".header")?.offsetHeight || 76) - 16;
    lenis.scrollTo(target, { offset, duration: 0.8 });
    return true;
  }

  // The existing router owns cross-page navigation; only same-page route
  // links use Lenis. Other anchors (including the skip link) remain native.
  document.addEventListener("click", (event) => {
    if (!lenis || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.("a[data-route][href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname ||
        url.search !== location.search || !url.hash) return;
    let target;
    try { target = document.getElementById(decodeURIComponent(url.hash.slice(1))); }
    catch (_) { return; }
    if (!target || !scrollTo(target)) return;
    event.preventDefault();
    if (location.hash !== url.hash) history.pushState(history.state, "", url.hash);
  });

  reduced.addEventListener("change", () => {
    syncEngine();
    if (reduced.matches) {
      resetPage();
      for (const card of animatedCards) {
        window.gsap?.killTweensOf(card);
        clearMotion(card);
      }
      animatedCards.clear();
      for (const dialog of activeDialogs) {
        window.gsap?.killTweensOf(dialog);
        clearMotion(dialog);
      }
    }
  });
  smoothDesktop.addEventListener("change", syncLenis);
  window.addEventListener("pagehide", destroyLenis);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) { resetPage(); syncLenis(); }
  });

  // Decorative hero textures run only when their own surfaces are visible.
  // Keep the static heading and CTA when CSS clipping or motion is unavailable.
  function initGoldenPetals() {
    const targets = [...document.querySelectorAll(".petal-name, .petal-cta")];
    if (!targets.length) return;
    const visible = new Set();
    let suspended = false;
    const forced = matchMedia("(forced-colors: active)");
    const sync = () => {
      const enabled = !suspended && !reduced.matches && !forced.matches && !document.hidden;
      targets.forEach((target) =>
        target.classList.toggle("petals-active", enabled && visible.has(target)),
      );
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        sync();
      }, { threshold: 0.01 });
      targets.forEach((target) => observer.observe(target));
    } else {
      // Native SVG animation still works if an older browser lacks observation.
      targets.forEach((target) => visible.add(target));
    }

    reduced.addEventListener("change", sync);
    forced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", () => { suspended = true; sync(); });
    window.addEventListener("pageshow", () => { suspended = false; sync(); });
    sync();
  }

  window.portfolioMotion = {
    leavePage, resetPage, revealCard, finishCardReveal, animateDialog, closeDialog, scrollTo,
    get engines() { return { gsap: hasGSAP(), lenis: Boolean(lenis) }; },
  };
  syncEngine();
  enterPage();
  syncLenis();
  initGoldenPetals();
})();
