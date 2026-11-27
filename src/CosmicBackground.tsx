import { useEffect, useRef } from "react";

/** The size of the viewport, in CSS pixels, that the stars move across. */
interface Field {
  width: number;
  height: number;
}

/** One star: it rises slowly, twinkles, and starts again below the field. */
class Particle {
  x = 0;
  y = 0;
  size = 0;
  speed = 0;
  baseAlpha = 0;
  alpha = 0;
  twinkleSpeed = 0;
  twinkleOffset = 0;
  color = "";
  readonly field: Field;

  constructor(field: Field) {
    this.field = field;
    this.reset(true);
  }

  reset(initial = false) {
    this.x = Math.random() * this.field.width;
    this.y = initial
      ? Math.random() * this.field.height
      : this.field.height + 10;

    const depth = Math.pow(Math.random(), 3);
    this.size = depth * 1.2 + 0.4;
    this.speed = depth * 0.1 + 0.02;
    this.baseAlpha = depth * 0.4 + 0.2;
    this.alpha = this.baseAlpha;
    this.twinkleSpeed = Math.random() * 0.01 + 0.005;
    this.twinkleOffset = Math.random() * Math.PI * 2;

    const colorRand = Math.random();
    if (colorRand < 0.25) {
      this.color = "212, 175, 55";
    } else if (colorRand < 0.5) {
      this.color = "168, 156, 200";
    } else {
      this.color = "248, 247, 252";
    }
  }

  update() {
    this.y -= this.speed;
    this.twinkleOffset += this.twinkleSpeed;
    this.alpha = this.baseAlpha + Math.sin(this.twinkleOffset) * 0.1;
    if (this.y < -10) this.reset();
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = `rgba(${this.color}, ${Math.max(
      0,
      Math.min(1, this.alpha),
    )})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Sizes the canvas to the viewport and fills it with a fresh set of stars. */
function resize(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
): Particle[] {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  const field = { width: window.innerWidth, height: window.innerHeight };
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.floor((field.width * field.height) / 12000);
  return Array.from(
    { length: Math.min(count, 200) },
    () => new Particle(field),
  );
}

/**
 * A field of slowly rising stars behind the page. The prerendered canvas is
 * empty; the stars start after hydration, and never under reduced motion.
 */
export function CosmicBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (
      !canvas ||
      !ctx ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let particles = resize(canvas, ctx);
    let frame = 0;
    let resizeTimeout = 0;

    const onResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        particles = resize(canvas, ctx);
      }, 150);
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.update();
        p.draw(ctx);
      }
      frame = requestAnimationFrame(animate);
    };

    window.addEventListener("resize", onResize, { passive: true });
    animate();

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(resizeTimeout);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} className="cosmic-canvas" aria-hidden="true" />;
}
