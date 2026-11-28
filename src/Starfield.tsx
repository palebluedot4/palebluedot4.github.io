// The field of stars behind the page, drawn on a canvas once the page has
// hydrated; until then, and with JavaScript off, the plain background shows.
// Stars take blackbody colors by spectral class (Mitchell Charity's "What
// color are the stars?"), twinkle gently and drift slowly up. Three depths
// move at different rates as the page scrolls. Under reduced motion the field
// is drawn still, and redrawn only when the page scrolls or resizes. The
// stars stay put through a resize that only changes the height, as a mobile
// URL bar does; a new width, or room enough to thin them out, deals anew.
import { useEffect, useRef } from "react";
import { onMotionPreferenceChange, prefersReducedMotion } from "./motion.ts";

/** RGB by class, M to B, with cumulative weights: most stars lean warm. */
const colors = [
  "255, 204, 111", // M
  "255, 210, 161", // K
  "255, 244, 234", // G
  "248, 247, 255", // F
  "202, 215, 255", // A
  "170, 191, 255", // B
];
const weights = [0.3, 0.55, 0.72, 0.85, 0.95, 1];

/** Stars per 9,000 square pixels of viewport, capped at 400. */
const density = 1.3;

/**
 * The share of its due stars a field may fall to, as a resize adds room,
 * before it is dealt anew: below it, the thinning shows.
 */
const thinnest = 0.8;

const starCount = (w: number, h: number) =>
  Math.min(400, Math.floor(((w * h) / 9000) * density));

interface Star {
  x: number;
  y: number;
  r: number;
  /** 0 is far, 1 near: near stars are larger, brighter and move more. */
  depth: number;
  alpha: number;
  phase: number;
  speed: number;
  color: string;
}

function makeStars(w: number, h: number): Star[] {
  return Array.from({ length: starCount(w, h) }, () => {
    const depth = Math.pow(Math.random(), 2.2);
    const pick = Math.random();
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.35 + depth * 1.5,
      depth,
      alpha: 0.25 + depth * 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.004 + Math.random() * 0.012,
      color: colors[weights.findIndex((weight) => pick <= weight)]!,
    };
  });
}

export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let still = prefersReducedMotion();
    let stars: Star[] = [];
    let w = 0;
    let h = 0;
    let dpr = 0;
    let frame = 0;

    /**
     * Fits the canvas to the box the stylesheet gives it, and the stars to
     * the canvas; true if anything changed.
     */
    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (box.width === w && box.height === h && ratio === dpr) return false;
      if (
        box.width !== w ||
        stars.length < starCount(box.width, box.height) * thinnest
      ) {
        stars = makeStars(box.width, box.height);
      } else if (box.height !== h && h > 0) {
        // Only the height changed: the same stars, spread over it.
        for (const star of stars) star.y *= box.height / h;
      }
      w = box.width;
      h = box.height;
      dpr = ratio;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const scroll = window.scrollY;
      for (const star of stars) {
        if (!still) {
          star.phase += star.speed;
          star.y -= 0.02 + star.depth * 0.06;
          if (star.y < -4) star.y = h + 4;
        }
        const alpha = still
          ? star.alpha
          : star.alpha + Math.sin(star.phase) * 0.18;
        // Parallax: nearer stars scroll further, wrapping top to bottom.
        const y = (((star.y - scroll * star.depth * 0.25) % h) + h) % h;
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = `rgb(${star.color})`;
        ctx.beginPath();
        ctx.arc(star.x, y, star.r, 0, Math.PI * 2);
        ctx.fill();
        // The nearest stars get a faint halo.
        if (star.depth > 0.8) {
          ctx.globalAlpha = alpha * 0.18;
          ctx.beginPath();
          ctx.arc(star.x, y, star.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    /** Draws a frame and, unless motion is reduced, keeps drawing. */
    const run = () => {
      draw();
      frame = still ? 0 : requestAnimationFrame(run);
    };

    resize();
    run();
    const onResize = () => {
      if (resize() && still) draw();
    };
    // Still, the field is redrawn on the next frame after a scroll, once
    // for however many scroll events came before it.
    const onScroll = () => {
      if (still && !frame) frame = requestAnimationFrame(run);
    };
    // The preference can change while the page is open: the loop stops, or
    // starts again, from the frame the field is on.
    const onMotionChange = () => {
      still = prefersReducedMotion();
      cancelAnimationFrame(frame);
      run();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    const unsubscribe = onMotionPreferenceChange(onMotionChange);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <canvas ref={ref} className="starfield" aria-hidden="true" />;
}
