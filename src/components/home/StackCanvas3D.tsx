import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ensureGsap, prefersReducedMotion } from '@/lib/smooth-scroll';

export interface StackCanvas3DProps {
  count: number;
  active: number;
  onSelect: (index: number) => void;
  /** Called when WebGL cannot start, so the parent can show the SVG stack instead. */
  onError: () => void;
}

// World units. Slabs are rounded squares lying flat, stacked along +Y.
const SIZE = 4;
const RADIUS = 0.45;
const DEPTH = 0.22;
const GAP = 0.9;
const LIFT = 0.38;
const MAKE_ROOM = 0.26;
const TILT = (3 * Math.PI) / 180;

interface Palette {
  accent: THREE.Color;
  edge: THREE.Color;
  surface: THREE.Color;
  dot: THREE.Color;
}

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const pick = (name: string, fallback: string) => new THREE.Color(css.getPropertyValue(name).trim() || fallback);
  return {
    accent: pick('--stack-accent', '#0284c7'),
    edge: pick('--border-strong', '#d4d4d8'),
    surface: pick('--surface', '#ffffff'),
    dot: pick('--muted-fg', '#52525b'),
  };
}

function roundedSquare(size: number, r: number): THREE.Shape {
  const h = size / 2;
  const s = new THREE.Shape();
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
}

interface Slab {
  lift: THREE.Group; // animated: lift and scale
  breath: THREE.Group; // animated: gentle bob on the active slab
  mesh: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>;
  edges: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineBasicMaterial>;
  dots: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
}

const offsetFor = (i: number, active: number) => (i === active ? LIFT : i > active ? MAKE_ROOM : 0);

/** The 3D stack. Loaded on demand; the SVG stack renders on the server and until this mounts. */
export default function StackCanvas3D({ count, active, onSelect, onError }: StackCanvas3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const api = useRef<{ setActive: (i: number, instant?: boolean) => void } | null>(null);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const activeRef = useRef(active);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof window === 'undefined') return;
    const gsap = ensureGsap();
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      onError();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    const target = new THREE.Vector3(0, ((count - 1) * GAP) / 2 + 0.1, 0);
    camera.position.set(10, 8.2, 10).add(target);
    camera.lookAt(target);

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const sun = new THREE.DirectionalLight(0xffffff, 1.1);
    sun.position.set(4, 10, 6);
    scene.add(sun);
    const glow = new THREE.PointLight(0xffffff, 0, 7, 1.6);
    scene.add(glow);

    const root = new THREE.Group();
    scene.add(root);
    let palette = readPalette();

    // Shared geometry for every slab.
    const slabGeometry = new THREE.ExtrudeGeometry(roundedSquare(SIZE, RADIUS), {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: 10,
    });
    slabGeometry.rotateX(-Math.PI / 2); // lie flat: extrusion now points up +Y
    const edgeGeometry = new THREE.EdgesGeometry(slabGeometry, 25);
    const dotPositions: number[] = [];
    const N = 7;
    for (let a = 0; a < N; a++)
      for (let b = 0; b < N; b++) {
        const span = SIZE - 1.1;
        dotPositions.push(-span / 2 + (a / (N - 1)) * span, DEPTH + 0.045, -span / 2 + (b / (N - 1)) * span);
      }
    const dotGeometry = new THREE.BufferGeometry();
    dotGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dotPositions, 3));

    const slabs: Slab[] = [];
    for (let i = 0; i < count; i++) {
      const base = new THREE.Group();
      base.position.y = i * GAP;
      const lift = new THREE.Group();
      const breath = new THREE.Group();
      const mesh = new THREE.Mesh(
        slabGeometry,
        new THREE.MeshStandardMaterial({ color: palette.surface, transparent: true, opacity: 0.26, roughness: 0.55, metalness: 0.05, emissive: palette.accent, emissiveIntensity: 0, depthWrite: false }),
      );
      mesh.userData.index = i;
      mesh.renderOrder = i;
      const edges = new THREE.LineSegments(edgeGeometry, new THREE.LineBasicMaterial({ color: palette.edge, transparent: true, opacity: 0.55 }));
      const dots = new THREE.Points(dotGeometry, new THREE.PointsMaterial({ color: palette.dot, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0.3 }));
      breath.add(mesh, edges, dots);
      lift.add(breath);
      base.add(lift);
      root.add(base);
      slabs.push({ lift, breath, mesh, edges, dots });
    }

    // Dashed vertical guides at the four corners tie the slabs into one stack.
    const h = SIZE / 2 - 0.15;
    const top = (count - 1) * GAP + LIFT + DEPTH;
    const guidePoints: THREE.Vector3[] = [];
    for (const [x, z] of [[-h, -h], [h, -h], [h, h], [-h, h]]) guidePoints.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, top, z));
    const guideGeometry = new THREE.BufferGeometry().setFromPoints(guidePoints);
    const guideMaterial = new THREE.LineDashedMaterial({ color: palette.edge, dashSize: 0.08, gapSize: 0.12, transparent: true, opacity: 0.7 });
    const guides = new THREE.LineSegments(guideGeometry, guideMaterial);
    guides.computeLineDistances();
    root.add(guides);

    let hovered: number | null = null;
    let current = activeRef.current;

    const applyLook = (instant: boolean) => {
      const d = instant || reduced ? 0 : 0.6;
      slabs.forEach((s, i) => {
        const on = i === current;
        const hover = i === hovered && !on;
        gsap.to(s.lift.position, { y: offsetFor(i, current), duration: d, ease: 'power3.out', overwrite: true });
        gsap.to(s.lift.scale, { x: on ? 1.04 : 1, z: on ? 1.04 : 1, duration: d, ease: 'power3.out', overwrite: true });
        gsap.to(s.mesh.material, { opacity: on ? 0.5 : hover ? 0.34 : 0.24, emissiveIntensity: on ? 0.55 : 0, duration: d, overwrite: true });
        gsap.to(s.edges.material, { opacity: on || hover ? 1 : 0.5, duration: d, overwrite: true });
        gsap.to(s.dots.material, { opacity: on ? 0.95 : hover ? 0.55 : 0.28, duration: d, overwrite: true });
        s.mesh.material.color.copy(on ? palette.accent.clone().lerp(palette.surface, 0.55) : palette.surface);
        s.mesh.material.emissive.copy(palette.accent);
        s.edges.material.color.copy(on ? palette.accent : hover ? palette.accent.clone().lerp(palette.edge, 0.5) : palette.edge);
        s.dots.material.color.copy(on ? palette.accent : palette.dot);
      });
      glow.color.copy(palette.accent);
      gsap.to(glow.position, { x: 0, y: current * GAP + LIFT + 1.2, z: 0, duration: d, ease: 'power3.out', overwrite: true });
      gsap.to(glow, { intensity: 2.2, duration: d, overwrite: true });
      guideMaterial.color.copy(palette.edge);
    };

    const setActive = (i: number, instant = false) => {
      current = i;
      slabs.forEach((s) => {
        gsap.killTweensOf(s.breath.position);
        if (instant || reduced) s.breath.position.y = 0;
        else gsap.to(s.breath.position, { y: 0, duration: 0.3 });
      });
      applyLook(instant);
      if (!reduced) gsap.to(slabs[i].breath.position, { y: 0.06, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.6 });
    };
    api.current = { setActive };
    setActive(current, true);

    // Sizing: an orthographic frustum that always fits the whole stack.
    const resize = () => {
      const w = host.clientWidth || 1;
      const hgt = host.clientHeight || 1;
      const aspect = w / hgt;
      const viewH = Math.max(7.4, 7.6 / aspect);
      camera.left = (-viewH * aspect) / 2;
      camera.right = (viewH * aspect) / 2;
      camera.top = viewH / 2;
      camera.bottom = -viewH / 2;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, hgt, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    // Raycasting for hover and click on the slabs themselves.
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const meshes = slabs.map((s) => s.mesh);
    const toX = reduced ? null : gsap.quickTo(root.rotation, 'x', { duration: 0.8, ease: 'power3.out' });
    const toZ = reduced ? null : gsap.quickTo(root.rotation, 'z', { duration: 0.8, ease: 'power3.out' });
    const pick = (e: PointerEvent): number | null => {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      // The topmost slab under the pointer wins, matching what the eye sees through the glass.
      let best: number | null = null;
      for (const hit of hits) {
        const idx = hit.object.userData.index as number;
        if (best === null || idx > best) best = idx;
      }
      return best;
    };
    const onMove = (e: PointerEvent) => {
      const next = pick(e);
      if (next !== hovered) {
        hovered = next;
        renderer.domElement.style.cursor = next === null ? 'default' : 'pointer';
        applyLook(false);
      }
      const r = renderer.domElement.getBoundingClientRect();
      toX?.((((e.clientY - r.top) / r.height) - 0.5) * 2 * TILT);
      toZ?.((((e.clientX - r.left) / r.width) - 0.5) * -2 * TILT);
    };
    const onLeave = () => {
      hovered = null;
      renderer.domElement.style.cursor = 'default';
      applyLook(false);
      toX?.(0);
      toZ?.(0);
    };
    const onClick = (e: PointerEvent) => {
      const idx = pick(e);
      if (idx !== null) selectRef.current(idx);
    };
    const canvas = renderer.domElement;
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick as EventListener);

    // Theme sync: re-read the CSS tokens when the root class changes.
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      applyLook(true);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // Render on the GSAP ticker, only while the stage is on screen.
    let visible = true;
    const render = () => {
      if (visible) renderer.render(scene, camera);
    };
    gsap.ticker.add(render);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      onError();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      api.current = null;
      gsap.ticker.remove(render);
      io.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick as EventListener);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      gsap.killTweensOf(root.rotation);
      gsap.killTweensOf(glow);
      gsap.killTweensOf(glow.position);
      for (const s of slabs) {
        gsap.killTweensOf([s.lift.position, s.lift.scale, s.breath.position, s.mesh.material, s.edges.material, s.dots.material]);
        s.mesh.material.dispose();
        s.edges.material.dispose();
        s.dots.material.dispose();
      }
      slabGeometry.dispose();
      edgeGeometry.dispose();
      dotGeometry.dispose();
      guideGeometry.dispose();
      guideMaterial.dispose();
      renderer.dispose();
      canvas.remove();
    };
    // The scene is built once; active changes go through api.current below.
  }, [count]);

  useEffect(() => {
    activeRef.current = active;
    api.current?.setActive(active);
  }, [active]);

  return <div ref={hostRef} className="h-full w-full" />;
}
