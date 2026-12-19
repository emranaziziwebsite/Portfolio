/**
 * 3D scenes (Three.js) for any `<canvas data-scene="...">` on the page:
 *   globe    – particle globe, wireframe crystal and orbit rings (hero)
 *   wave     – flowing particle wave (section divider)
 *   knot     – glowing particle knot (projects intro)
 *   planet   – a cute smiling planet with moons (contact)
 *   floaties – floating pastel shapes (certificates)
 *
 * Three.js is downloaded once, after the page has loaded. Each scene only
 * starts when it scrolls near the screen and pauses when it leaves. Users
 * who prefer reduced motion, or browsers without WebGL, see no 3D.
 */
import type * as THREENS from "three";
import type {
  BufferAttribute,
  BufferGeometry,
  Color,
  Object3D,
  PerspectiveCamera,
  Points,
  PointsMaterial,
} from "three";

import { onSiteLoaded, prefersReducedMotion } from "./motion-prefs";

type Three = typeof THREENS;
type Variant = "globe" | "wave" | "knot" | "planet" | "floaties";

interface Scene {
  root: Object3D;
  camera: PerspectiveCamera;
  update: (time: number) => void;
  /** How strongly the scene leans towards the mouse (0 = not at all). */
  parallax?: number;
}

const COLORS = ["#38bdf8", "#818cf8", "#c084fc"] as const;
const PASTELS = ["#7dd3fc", "#a5b4fc", "#d8b4fe", "#f9a8d4", "#fde68a", "#6ee7b7"] as const;
const small = (): boolean => window.innerWidth < 700;

function supportsWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Colour along the cyan → indigo → purple brand gradient (t from 0 to 1). */
function gradient(THREE: Three, t: number): Color {
  const stops = COLORS.map((c) => new THREE.Color(c));
  const scaled = Math.min(0.999, Math.max(0, t)) * (stops.length - 1);
  const i = Math.floor(scaled);
  return stops[i]!.clone().lerp(stops[i + 1]!, scaled - i);
}

function glowPoints(
  THREE: Three,
  positions: Float32Array,
  colors: Float32Array,
  size: number,
): Points<BufferGeometry, PointsMaterial> {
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

/** A soft field of twinkling stars around a scene. */
function starField(THREE: Three, count: number, spread: number): Points {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions.set(
      [(Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread * 0.5],
      i * 3,
    );
    const c = gradient(THREE, Math.random());
    colors.set([c.r, c.g, c.b], i * 3);
  }
  return glowPoints(THREE, positions, colors, 0.035);
}

/* ---------- Scenes ---------- */

function globe(THREE: Three): Scene {
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 9.4;
  const root = new THREE.Group();

  const count = small() ? 600 : 900;
  const radius = 2.35;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    positions.set([Math.cos(golden * i) * r * radius, y * radius, Math.sin(golden * i) * r * radius], i * 3);
    const c = gradient(THREE, (y + 1) / 2);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  const ball = glowPoints(THREE, positions, colors, 0.045);
  root.add(ball);

  const crystal = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)),
    new THREE.LineBasicMaterial({ color: "#818cf8", transparent: true, opacity: 0.35 }),
  );
  root.add(crystal);

  const rings = [
    { radius: 2.9, tilt: [1.2, 0.3], color: COLORS[0], speed: 0.6 },
    { radius: 3.2, tilt: [1.9, -0.5], color: COLORS[2], speed: -0.45 },
  ].map(({ radius: r, tilt, color, speed }) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(tilt[0]!, tilt[1]!, 0);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.008, 8, 160),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 }),
    );
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshBasicMaterial({ color }));
    moon.position.x = r;
    pivot.add(ring, moon);
    root.add(pivot);
    return { pivot, speed };
  });

  return {
    root,
    camera,
    parallax: 1,
    update: (t) => {
      ball.rotation.y = t * 0.12;
      ball.scale.setScalar(1 + Math.sin(t * 1.4) * 0.015);
      crystal.rotation.set(t * 0.08, -t * 0.18, 0);
      rings.forEach(({ pivot, speed }) => (pivot.rotation.z = t * speed));
    },
  };
}

function wave(THREE: Three): Scene {
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 2.4, 7);
  camera.lookAt(0, 0, 0);
  const root = new THREE.Group();

  const cols = small() ? 70 : 130;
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
        const x = positions[i]!;
        const z = positions[i + 2]!;
        positions[i + 1] = Math.sin(x * 0.45 + t * 1.2) * 0.45 + Math.cos(z * 0.9 + t) * 0.3;
      }
      attribute.needsUpdate = true;
    },
  };
}

function knot(THREE: Three): Scene {
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 10;
  const root = new THREE.Group();

  const geometry = new THREE.TorusKnotGeometry(2, 0.55, small() ? 160 : 260, 20, 2, 3);
  const source = geometry.getAttribute("position") as BufferAttribute;
  const positions = new Float32Array(source.array);
  const colors = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i += 3) {
    const c = gradient(THREE, (positions[i + 1]! + 2.6) / 5.2);
    colors.set([c.r, c.g, c.b], i);
  }
  geometry.dispose();
  const shape = glowPoints(THREE, positions, colors, 0.04);
  root.add(shape, starField(THREE, 260, 18));

  return {
    root,
    camera,
    parallax: 0.6,
    update: (t) => {
      shape.rotation.set(t * 0.15, t * 0.22, 0);
      shape.scale.setScalar(1 + Math.sin(t * 0.9) * 0.04);
    },
  };
}

function planet(THREE: Three): Scene {
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 7.6;
  const root = new THREE.Group();

  root.add(new THREE.AmbientLight("#ffffff", 1.3));
  const sun = new THREE.DirectionalLight("#ffffff", 2.4);
  sun.position.set(-3, 4, 5);
  root.add(sun);

  const body = new THREE.Group();
  root.add(body);

  const ball = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.5, 3),
    new THREE.MeshStandardMaterial({
      color: "#8b9cfb",
      roughness: 0.45,
      flatShading: true,
      emissive: "#3b2a7a",
      emissiveIntensity: 0.35,
    }),
  );
  body.add(ball);

  // A friendly face: eyes with sparkles, rosy cheeks and a smile.
  const dark = new THREE.MeshBasicMaterial({ color: "#0b1120" });
  const white = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const blush = new THREE.MeshBasicMaterial({ color: "#f9a8d4", transparent: true, opacity: 0.8 });
  const eyes = [-0.48, 0.48].map((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 20), dark);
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
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 10, 30, Math.PI), dark);
  smile.position.set(0, -0.15, 1.45);
  smile.rotation.z = Math.PI;
  body.add(smile);

  // Ring of sparkles around the planet.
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

  // Little moons on their own orbits.
  const moons = (["#f9a8d4", "#fde68a", "#6ee7b7"] as const).map((color, i) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(0.5 + i * 0.6, i, 0);
    const moon = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.16 + i * 0.03, 1),
      new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.5 }),
    );
    moon.position.x = 2.9 + i * 0.35;
    pivot.add(moon);
    root.add(pivot);
    return { pivot, moon, speed: 0.7 - i * 0.18 };
  });

  root.add(starField(THREE, 160, 14));

  return {
    root,
    camera,
    parallax: 0.5,
    update: (t) => {
      body.rotation.y = Math.sin(t * 0.8) * 0.35;
      body.rotation.z = Math.sin(t * 0.6) * 0.08;
      body.position.y = Math.sin(t * 1.3) * 0.12;
      // Blink every few seconds.
      const blink = t % 4 < 0.12 ? 0.15 : 1;
      eyes.forEach((eye) => (eye.scale.y = blink));
      ring.rotation.y = t * 0.25;
      moons.forEach(({ pivot, moon, speed }) => {
        pivot.rotation.y = t * speed;
        moon.rotation.x = t;
      });
    },
  };
}

function floaties(THREE: Three): Scene {
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 12;
  const root = new THREE.Group();
  root.add(new THREE.AmbientLight("#ffffff", 1.4));
  const light = new THREE.DirectionalLight("#ffffff", 2.2);
  light.position.set(2, 5, 6);
  root.add(light);

  const geometries = [
    new THREE.IcosahedronGeometry(0.5, 0),
    new THREE.TorusGeometry(0.4, 0.16, 12, 28),
    new THREE.OctahedronGeometry(0.5, 0),
    new THREE.ConeGeometry(0.42, 0.8, 5),
    new THREE.DodecahedronGeometry(0.45, 0),
    new THREE.SphereGeometry(0.38, 16, 16),
  ];

  const count = small() ? 8 : 18;
  // Half the visible width at the shapes' depth, so they sit beside the title.
  const spread = small() ? 5.5 : 17;
  const items = Array.from({ length: count }, (_, i) => {
    const mesh = new THREE.Mesh(
      geometries[i % geometries.length]!,
      new THREE.MeshStandardMaterial({ color: PASTELS[i % PASTELS.length]!, flatShading: true, roughness: 0.4 }),
    );
    const side = i % 2 === 0 ? -1 : 1;
    // Keep the middle (where the title is) clear.
    mesh.position.set(
      side * (spread * 0.42 + Math.random() * spread * 0.5),
      (Math.random() - 0.5) * 6,
      (Math.random() - 0.5) * 3,
    );
    mesh.scale.setScalar(0.6 + Math.random() * 0.7);
    root.add(mesh);
    return { mesh, baseY: mesh.position.y, phase: Math.random() * Math.PI * 2, spin: 0.3 + Math.random() * 0.6 };
  });

  return {
    root,
    camera,
    parallax: 0.4,
    update: (t) => {
      items.forEach(({ mesh, baseY, phase, spin }) => {
        mesh.position.y = baseY + Math.sin(t * 0.9 + phase) * 0.35;
        mesh.rotation.set(t * spin, t * spin * 0.7, 0);
      });
    },
  };
}

const BUILDERS: Record<Variant, (THREE: Three) => Scene> = { globe, wave, knot, planet, floaties };

/* ---------- Runner ---------- */

let threePromise: Promise<Three> | null = null;
const loadThree = (): Promise<Three> => (threePromise ??= import("three"));

const pointer = { x: 0, y: 0 };

function startScene(THREE: Three, canvas: HTMLCanvasElement): void {
  const variant = canvas.dataset["scene"] as Variant;
  const build = BUILDERS[variant];
  if (!build) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const { root, camera, update, parallax = 0.5 } = build(THREE);
  scene.add(root);

  const resize = (): void => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  let visible = true;
  let frame = 0;
  const startTime = performance.now();

  const render = (): void => {
    frame = 0;
    if (!visible || document.hidden) return;
    const t = (performance.now() - startTime) / 1000;
    update(t);
    root.rotation.x += (pointer.y * 0.35 * parallax - root.rotation.x) * 0.05;
    root.rotation.y += (pointer.x * 0.5 * parallax - root.rotation.y) * 0.05;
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
    // Start each scene the first time it comes near the screen.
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
