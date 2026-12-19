/**
 * 3D scene behind the profile photo: a glowing particle globe, a wireframe
 * crystal and two orbit rings, built with Three.js. It follows the mouse,
 * pauses while off screen, and is skipped for "reduce motion" users or
 * browsers without WebGL. Three.js is only downloaded after the page loads.
 */
import { onSiteLoaded, prefersReducedMotion } from "./motion-prefs";

const COLORS = ["#38bdf8", "#818cf8", "#c084fc"] as const;

function supportsWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
  } catch {
    return false;
  }
}

export function initHero3D(): void {
  const canvas = document.getElementById("hero-3d");
  if (!(canvas instanceof HTMLCanvasElement) || prefersReducedMotion() || !supportsWebGL()) return;

  onSiteLoaded(() => {
    void import("three").then((THREE) => {
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
      camera.position.z = 9.4;

      const root = new THREE.Group();
      scene.add(root);

      const palette = COLORS.map((c) => new THREE.Color(c));
      const mix = (t: number): InstanceType<typeof THREE.Color> => {
        const scaled = Math.min(0.999, Math.max(0, t)) * (palette.length - 1);
        const i = Math.floor(scaled);
        return palette[i]!.clone().lerp(palette[i + 1]!, scaled - i);
      };

      /* Particle globe (points spread evenly with a Fibonacci spiral) */
      const COUNT = 900;
      const RADIUS = 2.35;
      const positions = new Float32Array(COUNT * 3);
      const colors = new Float32Array(COUNT * 3);
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < COUNT; i++) {
        const y = 1 - (i / (COUNT - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const theta = golden * i;
        positions.set([Math.cos(theta) * r * RADIUS, y * RADIUS, Math.sin(theta) * r * RADIUS], i * 3);
        const c = mix((y + 1) / 2);
        colors.set([c.r, c.g, c.b], i * 3);
      }
      const globeGeometry = new THREE.BufferGeometry();
      globeGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      globeGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const globe = new THREE.Points(
        globeGeometry,
        new THREE.PointsMaterial({
          size: 0.045,
          vertexColors: true,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      root.add(globe);

      /* Wireframe crystal */
      const crystal = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)),
        new THREE.LineBasicMaterial({ color: "#818cf8", transparent: true, opacity: 0.35 }),
      );
      root.add(crystal);

      /* Orbit rings, each with a small "moon" */
      const rings: { pivot: InstanceType<typeof THREE.Group>; speed: number }[] = [];
      [
        { radius: 2.9, tilt: [1.2, 0.3], color: COLORS[0], speed: 0.6 },
        { radius: 3.2, tilt: [1.9, -0.5], color: COLORS[2], speed: -0.45 },
      ].forEach(({ radius, tilt, color, speed }) => {
        const pivot = new THREE.Group();
        pivot.rotation.set(tilt[0]!, tilt[1]!, 0);
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(radius, 0.008, 8, 160),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 }),
        );
        const moon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshBasicMaterial({ color }));
        moon.position.x = radius;
        pivot.add(ring, moon);
        root.add(pivot);
        rings.push({ pivot, speed });
      });

      /* Size the canvas to its CSS box */
      const resize = (): void => {
        const { clientWidth: w, clientHeight: h } = canvas;
        if (w === 0 || h === 0) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      new ResizeObserver(resize).observe(canvas);
      resize();

      /* Mouse parallax */
      const pointer = { x: 0, y: 0 };
      window.addEventListener(
        "pointermove",
        (e) => {
          pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
          pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
        },
        { passive: true },
      );

      /* Render only while visible */
      let visible = true;
      let frame = 0;
      const startTime = performance.now();

      const render = (): void => {
        frame = 0;
        if (!visible || document.hidden) return;
        const t = (performance.now() - startTime) / 1000;
        globe.rotation.y = t * 0.12;
        crystal.rotation.y = -t * 0.18;
        crystal.rotation.x = t * 0.08;
        rings.forEach(({ pivot, speed }) => (pivot.rotation.z = t * speed));
        root.rotation.x += (pointer.y * 0.35 - root.rotation.x) * 0.05;
        root.rotation.y += (pointer.x * 0.5 - root.rotation.y) * 0.05;
        const pulse = 1 + Math.sin(t * 1.4) * 0.015;
        globe.scale.setScalar(pulse);
        renderer.render(scene, camera);
        frame = requestAnimationFrame(render);
      };

      const start = (): void => {
        if (!frame) frame = requestAnimationFrame(render);
      };

      new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible) start();
      }).observe(canvas);
      document.addEventListener("visibilitychange", start);

      canvas.classList.add("ready");
      start();
    });
  });
}
