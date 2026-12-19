/**
 * 3D scenes (Three.js) for any `<canvas data-scene="...">` on the page:
 *   awards  – gold medal + graduation cap (certificates)
 *   bubbles – glossy speech bubbles saying hello (languages)
 *   desk    – laptop typing code + rubber duck (skills)
 *   wave    – flowing particle wave (section divider)
 *   knot    – glossy iridescent knot and ring (projects intro)
 *   planet  – a cute smiling planet with moons (contact)
 *
 * Realistic scenes use a studio environment map for reflections, filmic
 * tone mapping and soft contact shadows. Three.js is downloaded once,
 * after the page has loaded; each scene starts when it comes near the
 * screen and pauses when it leaves. Reduced-motion users and browsers
 * without WebGL see no 3D.
 */
import type * as THREENS from "three";
import type { BufferAttribute, Color, Object3D, PerspectiveCamera, Points, Sprite, Texture } from "three";

import { onSiteLoaded, prefersReducedMotion } from "./motion-prefs";

type Three = typeof THREENS;
type Variant = "awards" | "bubbles" | "desk" | "wave" | "knot" | "planet";

interface Scene {
  root: Object3D;
  camera: PerspectiveCamera;
  update: (time: number) => void;
  /** Use studio reflections, filmic tone mapping. */
  realistic?: boolean;
  /** How strongly the scene leans towards the mouse (0 = not at all). */
  parallax?: number;
  /** Called on resize with the visible half-width/height at depth 0. */
  layout?: (halfWidth: number, halfHeight: number) => void;
}

const COLORS = ["#38bdf8", "#818cf8", "#c084fc"] as const;

function supportsWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
  } catch {
    return false;
  }
}

/* ---------- Helpers ---------- */

/** Colour along the cyan → indigo → purple brand gradient (t from 0 to 1). */
function gradient(THREE: Three, t: number): Color {
  const stops = COLORS.map((c) => new THREE.Color(c));
  const scaled = Math.min(0.999, Math.max(0, t)) * (stops.length - 1);
  const i = Math.floor(scaled);
  return stops[i]!.clone().lerp(stops[i + 1]!, scaled - i);
}

function canvasTexture(
  THREE: Three,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function glowPoints(THREE: Three, positions: Float32Array, colors: Float32Array, size: number): Points {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
}

/** Twinkly little sparkles spread around a box. */
function sparkles(THREE: Three, count: number, w: number, h: number, tint?: string): Points {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions.set([(Math.random() - 0.5) * w, (Math.random() - 0.5) * h, (Math.random() - 0.5) * 4], i * 3);
    const c = tint ? new THREE.Color(tint) : gradient(THREE, Math.random());
    colors.set([c.r, c.g, c.b], i * 3);
  }
  return glowPoints(THREE, positions, colors, 0.06);
}

/** A soft blurry shadow under a floating object. */
function softShadow(THREE: Three, width: number): Sprite {
  const map = canvasTexture(THREE, 128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
  sprite.scale.set(width, width * 0.22, 1);
  return sprite;
}

/** Wraps an object so it bobs up and down above a soft shadow. */
function floater(THREE: Three, object: Object3D, shadowWidth: number) {
  const holder = new THREE.Group();
  const shadow = softShadow(THREE, shadowWidth);
  const baseY = object.position.y;
  shadow.position.y = -1.8;
  holder.add(object, shadow);
  return {
    holder,
    bob(t: number, phase = 0, height = 0.22) {
      const lift = Math.sin(t * 1.3 + phase);
      object.position.y = baseY + lift * height;
      shadow.material.opacity = 0.75 - lift * 0.2;
      shadow.scale.x = shadowWidth * (1 - lift * 0.08);
    },
  };
}

/** Places a pair of objects either side of a centred title. */
function sides(left: Object3D, right: Object3D, halfWidth: number): void {
  const wide = halfWidth > 9;
  const x = halfWidth * (wide ? 0.6 : 0.72);
  const scale = wide ? 1 : Math.max(0.4, halfWidth / 16);
  // On phones the title fills the width, so lift the objects above it.
  const y = wide ? 0 : 2;
  left.position.set(-x, y, 0);
  right.position.set(x, y, 0);
  left.scale.setScalar(scale);
  right.scale.setScalar(scale);
}

function titleCamera(THREE: Three): PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.6, 12);
  camera.lookAt(0, 0, 0);
  return camera;
}

/* ---------- Certificates: gold medal + graduation cap ---------- */

function awards(THREE: Three): Scene {
  const camera = titleCamera(THREE);
  const root = new THREE.Group();

  const gold = new THREE.MeshPhysicalMaterial({ color: "#f6c453", metalness: 1, roughness: 0.22, clearcoat: 0.6 });
  const goldDark = new THREE.MeshPhysicalMaterial({ color: "#d99a1e", metalness: 1, roughness: 0.35 });

  // Medal
  const medal = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.16, 64), goldDark);
  disc.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 20, 80), gold);
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.24 : 0.56;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 4,
    }),
    gold,
  );
  star.position.z = 0.06;
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 12, 32), gold);
  loop.position.y = 1.1;
  (["#38bdf8", "#8b5cf6"] as const).forEach((color, i) => {
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 1.5, 0.04),
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, sheen: 1, sheenColor: new THREE.Color("#e0e7ff") }),
    );
    const side = i === 0 ? -1 : 1;
    ribbon.position.set(side * 0.3, 1.85, -0.08);
    ribbon.rotation.z = side * -0.32;
    medal.add(ribbon);
  });
  medal.add(disc, rim, star, loop);
  medal.position.y = -0.4;

  // Graduation cap
  const navy = new THREE.MeshPhysicalMaterial({ color: "#2a2668", roughness: 0.55, clearcoat: 0.25 });
  const cap = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.1, 2.5), navy);
  board.rotation.y = Math.PI / 4;
  const skull = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.75, 48), navy);
  skull.position.y = -0.42;
  const button = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 20), gold);
  button.position.y = 0.08;
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.15, 10), gold);
  cord.rotation.z = Math.PI / 2;
  cord.position.set(0.58, 0.09, 0.05);
  const hang = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 10), gold);
  hang.position.set(1.15, -0.33, 0.05);
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 16), goldDark);
  tassel.position.set(1.15, -0.9, 0.05);
  cap.add(board, skull, button, cord, hang, tassel);
  cap.rotation.x = 0.42;
  cap.position.y = 0.2;

  const left = floater(THREE, medal, 2.6);
  const right = floater(THREE, cap, 3);
  root.add(left.holder, right.holder, sparkles(THREE, 90, 34, 7, "#fde68a"));

  return {
    root,
    camera,
    realistic: true,
    parallax: 0.35,
    layout: (hw) => sides(left.holder, right.holder, hw),
    update: (t) => {
      left.bob(t);
      right.bob(t, 1.6);
      medal.rotation.y = Math.sin(t * 0.9) * 0.7;
      cap.rotation.y = t * 0.35;
      tassel.rotation.z = Math.sin(t * 2) * 0.12;
    },
  };
}

/* ---------- Languages: glossy speech bubbles ---------- */

function bubbles(THREE: Three): Scene {
  const camera = titleCamera(THREE);
  const root = new THREE.Group();
  const font = (size: number): string => `800 ${size}px "Inter Variable", "Segoe UI", Tahoma, sans-serif`;

  const makeBubble = (text: string, color: string): Object3D => {
    const group = new THREE.Group();
    const material = new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), material);
    body.scale.set(1.45, 0.95, 0.5);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 24), material);
    tail.position.set(-0.75, -0.85, 0);
    tail.rotation.z = -0.6;
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 1.15),
      new THREE.MeshBasicMaterial({
        transparent: true,
        map: canvasTexture(THREE, 512, 256, (ctx) => {
          let size = 120;
          ctx.font = font(size);
          while (ctx.measureText(text).width > 440 && size > 40) {
            size -= 6;
            ctx.font = font(size);
          }
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#1e1b4b";
          ctx.fillText(text, 256, 132);
        }),
      }),
    );
    label.position.z = 0.51;
    group.add(body, tail, label);
    return group;
  };

  const words = [
    ["Hello", "#7dd3fc"],
    ["سلام", "#f9a8d4"],
    ["ستړی مه شې", "#fde68a"],
    ["Hallo", "#c4b5fd"],
  ] as const;

  const pairs = [0, 1].map((side) => {
    const group = new THREE.Group();
    const [textA, colorA] = words[side * 2]!;
    const [textB, colorB] = words[side * 2 + 1]!;
    const a = makeBubble(textA, colorA);
    const b = makeBubble(textB, colorB);
    // Side by side, so they stay above the language cards.
    a.position.set(side ? 1.7 : -1.7, 1.0, 0);
    b.position.set(side ? -1.4 : 1.4, 0.55, 0.6);
    b.scale.setScalar(0.85);
    group.add(a, b);
    return { group, a, b };
  });

  const left = floater(THREE, pairs[0]!.group, 3.4);
  const right = floater(THREE, pairs[1]!.group, 3.4);
  root.add(left.holder, right.holder);

  return {
    root,
    camera,
    realistic: true,
    parallax: 0.35,
    layout: (hw) => sides(left.holder, right.holder, hw),
    update: (t) => {
      left.bob(t, 0, 0.18);
      right.bob(t, 2, 0.18);
      pairs.forEach(({ a, b }, i) => {
        a.rotation.y = Math.sin(t * 0.8 + i) * 0.35;
        b.rotation.y = Math.sin(t * 0.8 + i + 1.5) * 0.35;
        a.position.y = 1.0 + Math.sin(t * 2 + i) * 0.08;
        b.rotation.z = Math.sin(t * 1.6 + i) * 0.06;
      });
    },
  };
}

/* ---------- Skills: laptop typing code + rubber duck ---------- */

const CODE: readonly (readonly [string, string])[] = [
  ["const ", "#c084fc"],
  ["emran", "#7dd3fc"],
  [" = {", "#e2e8f0"],
  ["\n  role: ", "#e2e8f0"],
  ['"Developer"', "#86efac"],
  [",\n  skills: [", "#e2e8f0"],
  ['"JS"', "#86efac"],
  [", ", "#e2e8f0"],
  ['"Python"', "#86efac"],
  ["],\n  coffee: ", "#e2e8f0"],
  ["Infinity", "#fdba74"],
  [",\n};\n", "#e2e8f0"],
  ["// building cool things", "#64748b"],
];

function desk(THREE: Three): Scene {
  const camera = titleCamera(THREE);
  const root = new THREE.Group();

  // Laptop
  const aluminium = new THREE.MeshPhysicalMaterial({
    color: "#a7afbe",
    metalness: 0.85,
    roughness: 0.3,
    clearcoat: 0.3,
  });
  const laptop = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 2.2), aluminium);
  const keyboard = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 1.05),
    new THREE.MeshStandardMaterial({
      roughness: 0.8,
      map: canvasTexture(THREE, 512, 192, (ctx) => {
        ctx.fillStyle = "#1f2430";
        ctx.fillRect(0, 0, 512, 192);
        ctx.fillStyle = "#3a4152";
        for (let row = 0; row < 5; row++) {
          for (let col = 0; col < 14; col++) {
            ctx.beginPath();
            ctx.roundRect(8 + col * 36, 8 + row * 36, 30, 30, 5);
            ctx.fill();
          }
        }
      }),
    }),
  );
  keyboard.rotation.x = -Math.PI / 2;
  keyboard.position.set(0, 0.061, -0.3);
  const trackpad = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 0.55),
    new THREE.MeshStandardMaterial({ color: "#8d95a5", roughness: 0.35 }),
  );
  trackpad.rotation.x = -Math.PI / 2;
  trackpad.position.set(0, 0.061, 0.68);

  // Screen that types code
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 640;
  screenCanvas.height = 400;
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  const screenCtx = screenCanvas.getContext("2d");
  const totalChars = CODE.reduce((n, [part]) => n + part.length, 0);
  let lastKey = "";

  const drawScreen = (chars: number, caret: boolean): void => {
    const key = `${chars}-${caret}`;
    if (!screenCtx || key === lastKey) return;
    lastKey = key;
    const ctx = screenCtx;
    const bg = ctx.createLinearGradient(0, 0, 640, 400);
    bg.addColorStop(0, "#0b1020");
    bg.addColorStop(1, "#1a1440");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 400);
    ["#f87171", "#fbbf24", "#34d399"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(28 + i * 24, 26, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 20px Consolas, monospace";
    ctx.fillText("emran.js", 280, 33);
    ctx.font = "600 27px Consolas, 'Courier New', monospace";
    let x = 30;
    let y = 92;
    let left = chars;
    for (const [part, color] of CODE) {
      if (left <= 0) break;
      ctx.fillStyle = color;
      for (const ch of part.slice(0, left)) {
        if (ch === "\n") {
          x = 30;
          y += 42;
          continue;
        }
        ctx.fillText(ch, x, y);
        x += ctx.measureText(ch).width;
      }
      left -= part.length;
    }
    if (caret) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(x + 2, y - 24, 3, 30);
    }
    screenTexture.needsUpdate = true;
  };
  drawScreen(0, true);

  const hinge = new THREE.Group();
  hinge.position.set(0, 0.06, -1.1);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.1, 0.08), aluminium);
  lid.position.y = 1.05;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 1.9),
    new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false }),
  );
  screen.position.set(0, 1.05, 0.045);
  hinge.add(lid, screen);
  hinge.rotation.x = -0.22;
  laptop.add(base, keyboard, trackpad, hinge);
  laptop.rotation.x = 0.38;
  laptop.position.y = -0.5;

  // Rubber duck
  const yellow = new THREE.MeshPhysicalMaterial({
    color: "#ffd23f",
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });
  const orange = new THREE.MeshPhysicalMaterial({ color: "#fb8c2c", roughness: 0.3, clearcoat: 1 });
  const black = new THREE.MeshPhysicalMaterial({ color: "#111827", roughness: 0.1, clearcoat: 1 });
  const white = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const blush = new THREE.MeshBasicMaterial({ color: "#f9a8d4", transparent: true, opacity: 0.85 });
  const duck = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), yellow);
  body.scale.set(1.2, 0.85, 1.05);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.66, 48, 32), yellow);
  head.position.set(0, 1.0, 0.25);
  const beak = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 16), orange);
  beak.scale.set(1.15, 0.42, 0.95);
  beak.position.set(0, 0.88, 0.9);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 24), yellow);
  tail.position.set(0, 0.45, -1.05);
  tail.rotation.x = -0.9;
  duck.add(body, head, beak, tail);
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), black);
    eye.position.set(side * 0.24, 1.12, 0.82);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), white);
    shine.position.set(0.03, 0.035, 0.07);
    eye.add(shine);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), blush);
    cheek.position.set(side * 0.42, 0.9, 0.73);
    cheek.lookAt(side * 1.2, 0.9, 3);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16), yellow);
    wing.scale.set(0.3, 0.55, 0.85);
    wing.position.set(side * 1.12, 0.05, -0.05);
    duck.add(eye, cheek, wing);
  });
  duck.position.y = -0.3;

  const left = floater(THREE, laptop, 3.6);
  const right = floater(THREE, duck, 2.6);
  root.add(left.holder, right.holder, sparkles(THREE, 80, 34, 7));

  return {
    root,
    camera,
    realistic: true,
    parallax: 0.35,
    layout: (hw) => sides(left.holder, right.holder, hw),
    update: (t) => {
      left.bob(t, 0, 0.15);
      right.bob(t, 1.2, 0.25);
      laptop.rotation.y = 0.45 + Math.sin(t * 0.6) * 0.25;
      duck.rotation.y = -0.4 + Math.sin(t * 0.9) * 0.45;
      duck.rotation.z = Math.sin(t * 1.8) * 0.06;
      // Type the code, pause a moment, then start again.
      const typed = Math.min(totalChars, Math.floor((t * 14) % (totalChars + 60)));
      drawScreen(typed, Math.floor(t * 2.2) % 2 === 0);
    },
  };
}

/* ---------- Divider: flowing particle wave ---------- */

function wave(THREE: Three): Scene {
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 2.4, 7);
  camera.lookAt(0, 0, 0);
  const root = new THREE.Group();

  const cols = window.innerWidth < 700 ? 70 : 130;
  const rows = 26;
  const positions = new Float32Array(cols * rows * 3);
  const colors = new Float32Array(cols * rows * 3);
  for (let x = 0; x < cols; x++) {
    for (let z = 0; z < rows; z++) {
      const i = (x * rows + z) * 3;
      positions[i] = (x / (cols - 1) - 0.5) * 26;
      positions[i + 2] = (z / (rows - 1) - 0.5) * 9;
      const c = gradient(THREE, x / (cols - 1));
      colors.set([c.r, c.g, c.b], i);
    }
  }
  const points = glowPoints(THREE, positions, colors, 0.06);
  root.add(points);
  const attribute = points.geometry.getAttribute("position") as BufferAttribute;

  return {
    root,
    camera,
    parallax: 0.25,
    update: (t) => {
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] =
          Math.sin(positions[i]! * 0.45 + t * 1.2) * 0.45 + Math.cos(positions[i + 2]! * 0.9 + t) * 0.3;
      }
      attribute.needsUpdate = true;
    },
  };
}

/* ---------- Projects: glossy iridescent knot + ring ---------- */

function knot(THREE: Three): Scene {
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 12;
  const root = new THREE.Group();

  const pearl = (color: string) =>
    new THREE.MeshPhysicalMaterial({
      color,
      metalness: 0.25,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      iridescence: 1,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [120, 480],
    });

  const knotMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(1.25, 0.42, 260, 48), pearl("#8b9cfb"));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.38, 48, 120), pearl("#c084fc"));
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), pearl("#38bdf8"));

  const left = floater(THREE, knotMesh, 3.2);
  const right = floater(THREE, ring, 3);
  const extra = floater(THREE, orb, 1.4);
  root.add(left.holder, right.holder, extra.holder, sparkles(THREE, 220, 30, 18));

  return {
    root,
    camera,
    realistic: true,
    parallax: 0.5,
    layout: (hw, hh) => {
      if (hw > hh) {
        left.holder.position.set(-hw * 0.55, 0.6, 0);
        right.holder.position.set(hw * 0.55, -0.4, 0);
        extra.holder.position.set(hw * 0.3, hh * 0.55, -2);
      } else {
        left.holder.position.set(0, hh * 0.58, 0);
        right.holder.position.set(0, -hh * 0.55, 0);
        extra.holder.position.set(hw * 0.6, hh * 0.1, -2);
      }
      const scale = Math.min(1, hw / 7);
      [left.holder, right.holder, extra.holder].forEach((h) => h.scale.setScalar(scale));
    },
    update: (t) => {
      left.bob(t);
      right.bob(t, 1.4);
      extra.bob(t, 2.6, 0.35);
      knotMesh.rotation.set(t * 0.25, t * 0.35, 0);
      ring.rotation.set(0.9 + Math.sin(t * 0.7) * 0.3, t * 0.4, 0);
    },
  };
}

/* ---------- Contact: cute smiling planet ---------- */

function planet(THREE: Three): Scene {
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 7.6;
  const root = new THREE.Group();

  const body = new THREE.Group();
  root.add(body);
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 64, 48),
    new THREE.MeshPhysicalMaterial({
      color: "#5b63f0",
      roughness: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.15,
      sheen: 0.25,
      sheenColor: new THREE.Color("#c4b5fd"),
    }),
  );
  body.add(ball);

  const dark = new THREE.MeshPhysicalMaterial({ color: "#0b1120", roughness: 0.1, clearcoat: 1 });
  const white = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const blush = new THREE.MeshBasicMaterial({ color: "#f9a8d4", transparent: true, opacity: 0.85 });
  const eyes = [-0.48, 0.48].map((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 24), dark);
    eye.position.set(x, 0.22, 1.42);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), white);
    shine.position.set(0.06, 0.07, 0.14);
    eye.add(shine);
    body.add(eye);
    return eye;
  });
  [-0.85, 0.85].forEach((x) => {
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), blush);
    cheek.position.set(x, -0.18, 1.27);
    cheek.lookAt(x * 2, -0.36, 6);
    body.add(cheek);
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 12, 30, Math.PI), dark);
  smile.position.set(0, -0.15, 1.45);
  smile.rotation.z = Math.PI;
  body.add(smile);

  const ringCount = 420;
  const ringPositions = new Float32Array(ringCount * 3);
  const ringColors = new Float32Array(ringCount * 3);
  for (let i = 0; i < ringCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2.1 + Math.random() * 0.7;
    ringPositions.set([Math.cos(a) * r, (Math.random() - 0.5) * 0.08, Math.sin(a) * r], i * 3);
    const c = gradient(THREE, (r - 2.1) / 0.7);
    ringColors.set([c.r, c.g, c.b], i * 3);
  }
  const ring = glowPoints(THREE, ringPositions, ringColors, 0.05);
  ring.rotation.set(0.35, 0, -0.25);
  root.add(ring);

  const moons = (["#f9a8d4", "#fde68a", "#6ee7b7"] as const).map((color, i) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(0.5 + i * 0.6, i, 0);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.16 + i * 0.03, 24, 24),
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1 }),
    );
    moon.position.x = 2.9 + i * 0.35;
    pivot.add(moon);
    root.add(pivot);
    return { pivot, speed: 0.7 - i * 0.18 };
  });

  root.add(sparkles(THREE, 120, 12, 9));

  return {
    root,
    camera,
    realistic: true,
    parallax: 0.5,
    update: (t) => {
      body.rotation.y = Math.sin(t * 0.8) * 0.35;
      body.rotation.z = Math.sin(t * 0.6) * 0.08;
      body.position.y = Math.sin(t * 1.3) * 0.12;
      const blink = t % 4 < 0.12 ? 0.15 : 1;
      eyes.forEach((eye) => (eye.scale.y = blink));
      ring.rotation.y = t * 0.25;
      moons.forEach(({ pivot, speed }) => (pivot.rotation.y = t * speed));
    },
  };
}

const BUILDERS: Record<Variant, (THREE: Three) => Scene> = { awards, bubbles, desk, wave, knot, planet };

/* ---------- Runner ---------- */

let threePromise: Promise<Three> | null = null;
const loadThree = (): Promise<Three> => (threePromise ??= import("three"));
const loadRoom = () => import("three/addons/environments/RoomEnvironment.js");

const pointer = { x: 0, y: 0 };

async function startScene(THREE: Three, canvas: HTMLCanvasElement): Promise<void> {
  const build = BUILDERS[canvas.dataset["scene"] as Variant];
  if (!build) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const { root, camera, update, parallax = 0.5, realistic = false, layout } = build(THREE);
  scene.add(root);

  if (realistic) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    const { RoomEnvironment } = await loadRoom();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    const key = new THREE.DirectionalLight("#ffffff", 1.6);
    key.position.set(-3, 5, 6);
    scene.add(key, new THREE.AmbientLight("#c7d2fe", 0.35));
  }

  const resize = (): void => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.length();
    layout?.(halfHeight * camera.aspect, halfHeight);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  let visible = true;
  let frame = 0;
  const startTime = performance.now();

  const render = (): void => {
    frame = 0;
    if (!visible || document.hidden) return;
    update((performance.now() - startTime) / 1000);
    root.rotation.x += (pointer.y * 0.25 * parallax - root.rotation.x) * 0.05;
    root.rotation.y += (pointer.x * 0.4 * parallax - root.rotation.y) * 0.05;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  const start = (): void => {
    if (!frame) frame = requestAnimationFrame(render);
  };

  new IntersectionObserver(
    ([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) start();
    },
    { rootMargin: "100px" },
  ).observe(canvas);
  document.addEventListener("visibilitychange", start);

  canvas.classList.add("ready");
  start();
}

export function initScenes(): void {
  const canvases = document.querySelectorAll<HTMLCanvasElement>("canvas[data-scene]");
  if (canvases.length === 0 || prefersReducedMotion() || !supportsWebGL()) return;

  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true },
  );

  onSiteLoaded(() => {
    const lazy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          lazy.unobserve(entry.target);
          void loadThree().then((THREE) => startScene(THREE, entry.target as HTMLCanvasElement));
        });
      },
      { rootMargin: "300px" },
    );
    canvases.forEach((canvas) => lazy.observe(canvas));
  });
}
