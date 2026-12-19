import { useEffect, useRef } from "react";

export type WaveTheme = "ps1" | "ps2" | "ps4" | "ps3" | "ps5" | "vita" | "psp" | "sonic" | "static";

type Ribbon = {
  y: number;
  amp: number;
  color: string;
  speed: number;
  thick: number;
  waves: number;
};

const LOOK: Record<
  WaveTheme,
  { sky: [string, string, string]; ribbons: Ribbon[]; glow: string; specks: number; mark: "wave" | "ps1" | "ps2" | "vita" | "psp" | "sonic" | "static" }
> = {
  ps1: {
    sky: ["#7e8288", "#c2c5c9", "#9a9ea3"],
    ribbons: [],
    glow: "rgba(0, 0, 0, 0)",
    specks: 0,
    mark: "ps1",
  },
  ps2: {
    sky: ["#02040c", "#0a1838", "#04060f"],
    ribbons: [],
    glow: "rgba(40, 80, 220, 0.35)",
    specks: 0,
    mark: "ps2",
  },
  ps4: {
    sky: ["#071018", "#102848", "#1a1038"],
    ribbons: [
      { y: 0.36, amp: 0.07, color: "rgba(88, 168, 255, 0.34)", speed: 0.32, thick: 0.16, waves: 5.2 },
      { y: 0.5, amp: 0.1, color: "rgba(146, 96, 255, 0.3)", speed: 0.22, thick: 0.2, waves: 3.6 },
      { y: 0.64, amp: 0.055, color: "rgba(64, 214, 206, 0.24)", speed: 0.4, thick: 0.13, waves: 6.4 },
    ],
    glow: "rgba(186, 220, 255, 0.16)",
    specks: 0,
    mark: "wave",
  },
  ps3: {
    sky: ["#04060c", "#0c1830", "#081018"],
    ribbons: [
      { y: 0.46, amp: 0.035, color: "rgba(210, 226, 242, 0.22)", speed: 0.16, thick: 0.05, waves: 2.4 },
      { y: 0.52, amp: 0.05, color: "rgba(92, 150, 210, 0.28)", speed: 0.22, thick: 0.09, waves: 3.1 },
      { y: 0.58, amp: 0.02, color: "rgba(255, 255, 255, 0.12)", speed: 0.12, thick: 0.03, waves: 1.6 },
    ],
    glow: "rgba(170, 200, 230, 0.1)",
    specks: 48,
    mark: "wave",
  },
  ps5: {
    sky: ["#05060a", "#10141e", "#0a1018"],
    ribbons: [
      { y: 0.72, amp: 0.02, color: "rgba(190, 210, 255, 0.14)", speed: 0.08, thick: 0.22, waves: 1.2 },
    ],
    glow: "rgba(230, 236, 255, 0.14)",
    specks: 28,
    mark: "wave",
  },
  vita: {
    sky: ["#03050a", "#07111e", "#04060c"],
    ribbons: [],
    glow: "rgba(0, 0, 0, 0)",
    specks: 0,
    mark: "vita",
  },
  psp: {
    sky: ["#7a4518", "#c56a16", "#f2c14a"],
    ribbons: [],
    glow: "rgba(0, 0, 0, 0)",
    specks: 0,
    mark: "psp",
  },
  sonic: {
    sky: ["#8fd4ff", "#1d7dff", "#0b4fc8"],
    ribbons: [],
    glow: "rgba(0, 0, 0, 0)",
    specks: 0,
    mark: "sonic",
  },
  static: {
    sky: ["#02030a", "#070b18", "#03040c"],
    ribbons: [],
    glow: "rgba(0, 0, 0, 0)",
    specks: 0,
    mark: "static",
  },
};

export function WaveField({ theme }: { theme: WaveTheme }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const look = LOOK[theme];
    let frame = 0;
    let dead = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = Array.from({ length: 180 }, (_, i) => {
      const seed = i * 97.13;
      return {
        x: (seed * 13.7) % 1,
        y: (seed * 7.3) % 1,
        r: i % 23 === 0 ? 1.9 : i % 6 === 0 ? 1.25 : 0.7,
        tw: 0.4 + (i % 7) * 0.18,
        phase: i * 0.7,
      };
    });

    const draw = (now: number) => {
      if (dead) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      const pw = Math.floor(width * dpr);
      const ph = Math.floor(height * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sky = ctx.createLinearGradient(0, 0, width, height);
      sky.addColorStop(0, look.sky[0]);
      sky.addColorStop(0.5, look.sky[1]);
      sky.addColorStop(1, look.sky[2]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      const time = reduced ? 1.2 : now / 1000;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const ribbon of look.ribbons) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 10) {
          const n = x / width;
          const y =
            height *
            (ribbon.y +
              Math.sin(n * ribbon.waves + time * ribbon.speed) * ribbon.amp +
              Math.sin(n * 2.1 - time * 0.18) * ribbon.amp * 0.4);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = ribbon.color;
        ctx.lineWidth = height * ribbon.thick;
        ctx.stroke();
      }
      if (look.mark === "ps1") {
        const cx = width * 0.5;
        const cy = height * 0.48;
        const radius = Math.min(width, height) * 0.34;
        const lid = ctx.createRadialGradient(cx, cy - radius * 0.2, radius * 0.1, cx, cy, radius);
        lid.addColorStop(0, "#d0d3d6");
        lid.addColorStop(0.72, "#b7babf");
        lid.addColorStop(1, "#8d9196");
        ctx.fillStyle = lid;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(70, 74, 78, 0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();
        const marks = ["#d23a3a", "#d2b23a", "#2f9a48", "#2a62c8"];
        marks.forEach((color, i) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(cx - 18 + i * 12, cy + radius * 0.28, 4, 0, Math.PI * 2);
          ctx.fill();
        });
        for (let i = 0; i < 5; i += 1) {
          const ox = width * (0.12 + i * 0.18) + Math.sin(time * 0.12 + i) * 36;
          const oy = height * (0.22 + (i % 3) * 0.2) + Math.cos(time * 0.09 + i * 1.4) * 28;
          const radius = Math.min(width, height) * (0.16 + (i % 3) * 0.05);
          const smoke = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
          smoke.addColorStop(0, "rgba(255, 255, 255, 0.14)");
          smoke.addColorStop(0.55, "rgba(220, 224, 228, 0.06)");
          smoke.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = smoke;
          ctx.beginPath();
          ctx.arc(ox, oy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (look.mark === "ps2") {
        const haze = ctx.createRadialGradient(width * 0.5, height * 0.48, 0, width * 0.5, height * 0.48, Math.max(width, height) * 0.46);
        haze.addColorStop(0, "rgba(28, 58, 170, 0.5)");
        haze.addColorStop(0.4, "rgba(10, 24, 80, 0.22)");
        haze.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, width, height);
        const tones = {
          white: ["#f3f5f8", "#d7dce4", "#9aa3b0"],
          light: ["#e6ebf1", "#c5ccd6", "#8d97a6"],
          mid: ["#9aa4b4", "#6d7786", "#4a5564"],
          dark: ["#5c6676", "#343c48", "#222831"],
        };
        const cube = (x: number, y: number, s: number, tone: keyof typeof tones) => {
          const [top, left, right] = tones[tone];
          const hw = s;
          const hh = s * 0.5;
          const dep = s * 0.92;
          ctx.fillStyle = top;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + hw, y + hh);
          ctx.lineTo(x, y + hh * 2);
          ctx.lineTo(x - hw, y + hh);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = left;
          ctx.beginPath();
          ctx.moveTo(x - hw, y + hh);
          ctx.lineTo(x, y + hh * 2);
          ctx.lineTo(x, y + hh * 2 + dep);
          ctx.lineTo(x - hw, y + hh + dep);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = right;
          ctx.beginPath();
          ctx.moveTo(x + hw, y + hh);
          ctx.lineTo(x, y + hh * 2);
          ctx.lineTo(x, y + hh * 2 + dep);
          ctx.lineTo(x + hw, y + hh + dep);
          ctx.closePath();
          ctx.fill();
        };
        const beam = (x: number, y: number, s: number, span: number) => {
          const hw = s * span;
          const hh = s * 0.42;
          const dep = s * 0.7;
          ctx.fillStyle = "#e7ecf2";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + hw, y + hh);
          ctx.lineTo(x, y + hh * 2);
          ctx.lineTo(x - hw * 0.35, y + hh);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#b7c0cc";
          ctx.beginPath();
          ctx.moveTo(x - hw * 0.35, y + hh);
          ctx.lineTo(x, y + hh * 2);
          ctx.lineTo(x, y + hh * 2 + dep);
          ctx.lineTo(x - hw * 0.35, y + hh + dep);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#8e98a8";
          ctx.beginPath();
          ctx.moveTo(x + hw, y + hh);
          ctx.lineTo(x, y + hh * 2);
          ctx.lineTo(x, y + hh * 2 + dep);
          ctx.lineTo(x + hw, y + hh + dep);
          ctx.closePath();
          ctx.fill();
        };
        const driftX = Math.sin(time * 0.22) * 8;
        const driftY = Math.cos(time * 0.18) * 6;
        ctx.save();
        ctx.translate(driftX, driftY);
        const s = Math.min(width, height) * 0.11;
        const leftX = width * 0.2;
        const leftY = height * 0.08;
        cube(leftX - s * 0.2, leftY, s * 0.85, "dark");
        cube(leftX + s * 1.15, leftY + s * 0.15, s * 0.7, "dark");
        cube(leftX - s * 0.55, leftY + s * 1.15, s * 1.15, "mid");
        cube(leftX + s * 0.85, leftY + s * 1.05, s * 1.05, "light");
        cube(leftX - s * 0.15, leftY + s * 2.15, s * 1.25, "white");
        cube(leftX + s * 1.35, leftY + s * 2.05, s * 1.15, "light");
        beam(leftX + s * 0.2, leftY + s * 3.35, s * 1.35, 1.7);
        cube(width * 0.78, height * 0.02, s * 0.9, "dark");
        cube(width * 0.9, height * 0.06, s * 0.75, "mid");
        cube(width * 0.84, height * 0.16, s * 1.05, "dark");
        cube(width * 0.9, height * 0.72, s * 0.7, "dark");
        cube(width * 0.97, height * 0.78, s * 0.85, "mid");
        const specks: [number, number, number, keyof typeof tones][] = [
          [0.33, 0.34, 0.42, "light"],
          [0.2, 0.64, 0.38, "mid"],
          [0.16, 0.74, 0.28, "dark"],
          [0.47, 0.8, 0.4, "light"],
          [0.64, 0.84, 0.32, "mid"],
        ];
        specks.forEach(([px, py, scale, tone]) => cube(px * width, py * height, s * scale, tone));
        ctx.restore();
        const trails: { color: string; a: [number, number]; c: [number, number]; b: [number, number] }[] = [
          { color: "#3dff6a", a: [0.08, 0.62], c: [0.18, 0.58], b: [0.3, 0.55] },
          { color: "#e060ff", a: [0.4, 0.2], c: [0.55, 0.16], b: [0.7, 0.12] },
          { color: "#ff3b3b", a: [0.58, 0.36], c: [0.74, 0.32], b: [0.9, 0.28] },
          { color: "#4aa6ff", a: [0.36, 0.9], c: [0.42, 0.7], b: [0.48, 0.5] },
        ];
        trails.forEach((trail, index) => {
          const travel = (time * 0.12 + index * 0.23) % 1;
          const ax = trail.a[0] * width;
          const ay = trail.a[1] * height;
          const cx = trail.c[0] * width;
          const cy = trail.c[1] * height;
          const bx = trail.b[0] * width;
          const by = trail.b[1] * height;
          const u = 1 - travel;
          const x1 = u * u * ax + 2 * u * travel * cx + travel * travel * bx;
          const y1 = u * u * ay + 2 * u * travel * cy + travel * travel * by;
          ctx.strokeStyle = trail.color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.quadraticCurveTo(cx, cy, bx, by);
          ctx.stroke();
          const head = ctx.createRadialGradient(x1, y1, 0, x1, y1, 10);
          head.addColorStop(0, "#ffffff");
          head.addColorStop(0.4, trail.color);
          head.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = head;
          ctx.beginPath();
          ctx.arc(x1, y1, 10, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (look.mark === "vita") {
        const bubbles = [
          { x: 0.22, y: 0.36, r: 0.3, color: "rgba(16, 78, 170, 0.42)", drift: 0.16 },
          { x: 0.74, y: 0.28, r: 0.2, color: "rgba(48, 140, 230, 0.24)", drift: 0.12 },
          { x: 0.58, y: 0.72, r: 0.36, color: "rgba(8, 42, 110, 0.5)", drift: 0.08 },
          { x: 0.1, y: 0.8, r: 0.16, color: "rgba(90, 180, 255, 0.16)", drift: 0.2 },
        ];
        bubbles.forEach((bubble, index) => {
          const ox = width * bubble.x + Math.sin(time * bubble.drift + index) * 28;
          const oy = height * bubble.y + Math.cos(time * bubble.drift * 0.7 + index) * 18;
          const radius = Math.min(width, height) * bubble.r;
          const glow = ctx.createRadialGradient(ox - radius * 0.15, oy - radius * 0.2, radius * 0.05, ox, oy, radius);
          glow.addColorStop(0, "rgba(170, 210, 255, 0.2)");
          glow.addColorStop(0.35, bubble.color);
          glow.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(ox, oy, radius, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (look.mark === "psp") {
        const wash = ctx.createLinearGradient(0, 0, 0, height);
        wash.addColorStop(0, "#6e3c14");
        wash.addColorStop(0.42, "#c56a18");
        wash.addColorStop(0.72, "#f0b03a");
        wash.addColorStop(1, "#ffe07a");
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, width, height);
        const crest = (x: number, base: number, amp: number, freq: number, speed: number) =>
          height * base + Math.sin((x / width) * Math.PI * 2 * freq + time * speed) * height * amp;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 8) ctx.lineTo(x, crest(x, 0.48, 0.055, 0.85, 0.18));
        ctx.lineTo(width, height);
        ctx.closePath();
        const gold = ctx.createLinearGradient(0, height * 0.4, 0, height);
        gold.addColorStop(0, "#e88820");
        gold.addColorStop(0.4, "#f6c04a");
        gold.addColorStop(1, "#ffe58a");
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.beginPath();
        for (let x = 0; x <= width; x += 8) {
          const y = crest(x, 0.48, 0.055, 0.85, 0.18);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(255, 236, 196, 0.9)";
        ctx.lineWidth = 3;
        ctx.shadowColor = "rgba(255, 196, 80, 0.8)";
        ctx.shadowBlur = 14;
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (look.mark === "sonic") {
        const hill = (base: number, amp: number, freq: number, color: string) => {
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 10) {
            ctx.lineTo(x, height * base + Math.sin(x / width * Math.PI * freq + time * 0.5) * height * amp);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.fill();
        };
        hill(0.62, 0.035, 2.2, "#167a32");
        hill(0.74, 0.025, 3.4, "#2eae45");
        const tile = 26;
        const scroll = (time * 90) % (tile * 2);
        for (let y = 0; y < height * 0.28; y += tile) {
          for (let x = -tile * 2; x < width + tile; x += tile) {
            if ((Math.floor((x + scroll) / tile) + Math.floor(y / tile)) % 2 === 0) {
              ctx.fillStyle = "#1f8a38";
              ctx.fillRect(x, height * 0.76 + y, tile + 1, tile + 1);
            }
          }
        }
        for (let i = 0; i < 7; i += 1) {
          const x = ((time * 80 + i * 170) % (width + 120)) - 60;
          const y = height * (0.22 + (i % 3) * 0.14) + Math.sin(time * 2 + i) * 14;
          const spin = Math.max(0.12, Math.abs(Math.cos(time * 3 + i)));
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(spin, 1);
          ctx.strokeStyle = "#ffe14a";
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#fff6c2";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (look.mark === "static") {
        const band = ctx.createLinearGradient(0, height * 0.15, width, height * 0.85);
        band.addColorStop(0, "rgba(0, 0, 0, 0)");
        band.addColorStop(0.42, "rgba(70, 82, 140, 0.22)");
        band.addColorStop(0.55, "rgba(190, 198, 230, 0.1)");
        band.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = band;
        ctx.fillRect(0, 0, width, height);
        for (const star of stars) {
          ctx.globalAlpha = reduced ? 0.9 : 0.35 + Math.abs(Math.sin(time * star.tw + star.phase)) * 0.65;
          ctx.fillStyle = star.r > 1.5 ? "#fff4d2" : "#ffffff";
          ctx.beginPath();
          ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else {
      const orbs = theme === "ps5" ? 4 : 3;
      for (let i = 0; i < orbs; i += 1) {
        const ox = width * (0.18 + i * 0.2) + Math.sin(time * 0.28 + i) * (theme === "ps5" ? 18 : 36);
        const oy = height * (theme === "ps5" ? 0.62 : 0.32 + (i % 2) * 0.22) + Math.cos(time * 0.22 + i) * 24;
        const radius = theme === "ps5" ? 220 : 150;
        const glow = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
        glow.addColorStop(0, look.glow);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(ox, oy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      }
      if (look.specks) {
        ctx.fillStyle = theme === "ps5" ? "rgba(230, 236, 255, 0.55)" : "rgba(220, 232, 246, 0.7)";
        for (let i = 0; i < look.specks; i += 1) {
          const seed = i * 97.13;
          const x = ((seed * 13 + time * (8 + (i % 5))) % width);
          const y = (seed * 7 + Math.sin(time * 0.3 + i) * 12) % height;
          const s = theme === "ps3" && i % 9 === 0 ? 2.2 : 1.2;
          ctx.fillRect(x, y, s, s);
        }
      }
      if (!reduced) frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
    };
  }, [theme]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
