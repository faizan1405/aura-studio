import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, DirectionalLight, DynamicDrawUsage, HemisphereLight, Mesh,
  MeshPhysicalMaterial, NeutralToneMapping, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three';
import { ARC, LOOP, type Pt } from './strands';

export interface Box { x: number; y: number; w: number; h: number }
export interface RibbonState {
  /** 0 = cloud, 1 = browser frame. */
  morph: number;
  /** Where the cloud and the frame sit, in canvas pixels. */
  cloud: Box;
  frame: Box;
  bar: number;
  time: number;
  tiltX: number;
  tiltY: number;
}

const DIST = 14;
const FOV = 30;
const CAPS = 5;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

/** How far each strand sits in front of (+) or behind (-) the flat mark, so the crossings read as over and under. */
const depthArc = (s: number) => 0.085 * Math.sin(s ** 0.75 * Math.PI) - 0.03 * s;
const depthLoop = (s: number) => 0.075 * Math.sin((s - 0.1) * Math.PI * 2.2);

class Strand {
  geo = new BufferGeometry();
  private pos: Float32Array;
  private nor: Float32Array;
  private col: Float32Array;
  private cloud: Vector3[];
  private hue: Color[] = [];
  private line: Vector3[];
  private rings: number;

  constructor(points: Pt[], depth: (s: number) => number, private n: number, private sides: number, private isLoop: boolean) {
    const curve = new CatmullRomCurve3(
      points.map(([x, y]) => new Vector3((x - 570) / 1040, (380 - y) / 1040, 0)), false, 'centripetal');
    this.cloud = curve.getSpacedPoints(n - 1);
    const blue = new Color('#0a3dff'), green = new Color('#05c07a');
    this.cloud.forEach((p, i) => {
      p.z = depth(i / (n - 1));
      this.hue.push(blue.clone().lerp(green, smooth((p.x + 0.42) / 0.86)));
    });
    this.line = this.cloud.map((p) => p.clone());
    this.rings = n + CAPS * 2;
    const count = this.rings * (sides + 1);
    this.pos = new Float32Array(count * 3);
    this.nor = new Float32Array(count * 3);
    this.col = new Float32Array(count * 3);
    const idx: number[] = [];
    for (let r = 0; r < this.rings - 1; r++)
      for (let k = 0; k < sides; k++) {
        const a = r * (sides + 1) + k, b = a + sides + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    this.geo.setIndex(idx);
    for (const [name, arr] of [['position', this.pos], ['normal', this.nor], ['color', this.col]] as const)
      this.geo.setAttribute(name, new BufferAttribute(arr, 3).setUsage(DynamicDrawUsage));
  }

  /** Point at s on the frame: the loop becomes the window outline, the arc becomes the line under the address bar. */
  private target(s: number, f: Box, bar: number, out: Vector3) {
    if (!this.isLoop) return out.set(f.x - f.w / 2 + f.w * s, f.y + f.h / 2 - bar, 0);
    const r = Math.min(f.w, f.h) * 0.045;
    const hw = f.w / 2, hh = f.h / 2, q = (Math.PI / 2) * r;
    const segs = [hw - r, q, f.h - 2 * r, q, f.w - 2 * r, q, f.h - 2 * r, q, hw - r];
    let d = s * segs.reduce((a, b) => a + b, 0), i = 0;
    while (i < 8 && d > segs[i]) d -= segs[i++];
    const a = d / r;
    switch (i) {
      case 0: out.set(-d, hh, 0); break;
      case 1: out.set(-hw + r - r * Math.sin(a), hh - r + r * Math.cos(a), 0); break;
      case 2: out.set(-hw, hh - r - d, 0); break;
      case 3: out.set(-hw + r - r * Math.cos(a), -hh + r - r * Math.sin(a), 0); break;
      case 4: out.set(-hw + r + d, -hh, 0); break;
      case 5: out.set(hw - r + r * Math.sin(a), -hh + r - r * Math.cos(a), 0); break;
      case 6: out.set(hw, -hh + r + d, 0); break;
      case 7: out.set(hw - r + r * Math.cos(a), hh - r + r * Math.sin(a), 0); break;
      default: out.set(hw - r - d, hh, 0);
    }
    out.x += f.x; out.y += f.y;
    return out;
  }

  update(st: RibbonState, frameRadius: number, cloudRadius: number) {
    const { n, sides, line } = this;
    const c = st.cloud, tmp = new Vector3(), white = new Color('#ffffff'), col = new Color();
    const cy = Math.cos(st.tiltY), sy = Math.sin(st.tiltY), cx = Math.cos(st.tiltX), sx = Math.sin(st.tiltX);
    const radii: number[] = [];
    for (let i = 0; i < n; i++) {
      const s = i / (n - 1);
      const m = smooth(st.morph * 1.45 - (1 - s) * 0.45);
      const p = this.cloud[i];
      const wob = Math.sin(st.time * 0.9 + s * 7) * 0.006;
      let x = p.x * c.w, y = (p.y + wob) * c.w, z = p.z * c.w;
      [x, z] = [x * cy + z * sy, z * cy - x * sy];
      [y, z] = [y * cx - z * sx, z * cx + y * sx];
      this.target(s, st.frame, st.bar, tmp);
      const lift = Math.sin(m * Math.PI);
      line[i].set(
        (x + c.x) * (1 - m) + tmp.x * m + lift * Math.sin(s * 9 + 1) * 0.35,
        (y + c.y) * (1 - m) + tmp.y * m + lift * Math.cos(s * 8) * 0.3,
        z * (1 - m) + lift * (1.4 + Math.sin(s * 11) * 0.7));
      radii[i] = cloudRadius * (1 - m) + frameRadius * m;
      col.copy(this.hue[i]).lerp(white, m);
      for (let r = i === 0 ? 0 : i + CAPS; r <= (i === n - 1 ? this.rings - 1 : i + CAPS); r++)
        for (let k = 0; k <= sides; k++) col.toArray(this.col, (r * (sides + 1) + k) * 3);
    }
    // Carry one normal along the line so the tube never twists.
    const t = new Vector3(), nrm = new Vector3(0, 0, 1), bin = new Vector3(), dir = new Vector3();
    const ring = (r: number, at: Vector3, rad: number, shift: number, slope: number) => {
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2, o = (r * (sides + 1) + k) * 3;
        dir.copy(nrm).multiplyScalar(Math.cos(a)).addScaledVector(bin, Math.sin(a));
        this.pos[o] = at.x + dir.x * rad + t.x * shift;
        this.pos[o + 1] = at.y + dir.y * rad + t.y * shift;
        this.pos[o + 2] = at.z + dir.z * rad + t.z * shift;
        const l = Math.sqrt(1 - slope * slope);
        this.nor[o] = dir.x * l + t.x * slope;
        this.nor[o + 1] = dir.y * l + t.y * slope;
        this.nor[o + 2] = dir.z * l + t.z * slope;
      }
    };
    for (let i = 0; i < n; i++) {
      t.copy(line[Math.min(n - 1, i + 1)]).sub(line[Math.max(0, i - 1)]).normalize();
      nrm.addScaledVector(t, -nrm.dot(t)).normalize();
      bin.crossVectors(t, nrm);
      if (i === 0) for (let q = 0; q < CAPS; q++) {
        const a = (q / CAPS) * (Math.PI / 2);
        ring(q, line[i], radii[i] * Math.sin(a), -radii[i] * Math.cos(a), -Math.cos(a));
      }
      ring(i + CAPS, line[i], radii[i], 0, 0);
      if (i === n - 1) for (let q = 1; q <= CAPS; q++) {
        const a = (q / CAPS) * (Math.PI / 2);
        ring(i + CAPS + q, line[i], radii[i] * Math.cos(a), radii[i] * Math.sin(a), Math.sin(a));
      }
    }
    for (const name of ['position', 'normal', 'color']) this.geo.attributes[name].needsUpdate = true;
  }
}

export function createRibbon(canvas: HTMLCanvasElement, light: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, light ? 1.5 : 1.75));
  const scene = new Scene();
  // Plain lights, no environment map: smoother along the tube and lighter on phones.
  scene.add(new HemisphereLight('#ffffff', '#5f8fd8', 2.5));
  for (const [x, y, z, power] of [[-3, 6, 6, 2.6], [5, 2, 7, 1.1], [0, 9, -3, 2.2]]) {
    const light = new DirectionalLight('#ffffff', power);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = DIST;
  const material = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.18 });
  const strands = [
    new Strand(ARC, depthArc, light ? 90 : 150, light ? 12 : 20, false),
    new Strand(LOOP, depthLoop, light ? 170 : 300, light ? 12 : 20, true),
  ];
  for (const s of strands) {
    const mesh = new Mesh(s.geo, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
  let W = 1, H = 1;
  return {
    /** For slow phones: fewer pixels. */
    lighten() {
      renderer.setPixelRatio(1);
      renderer.setSize(W, H, false);
    },
    resize(w: number, h: number) {
      W = w; H = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    draw(st: RibbonState) {
      const k = (2 * DIST * Math.tan((FOV * Math.PI) / 360)) / H; // world units per pixel
      const box = (b: Box): Box => ({ x: (b.x + b.w / 2 - W / 2) * k, y: (H / 2 - b.y - b.h / 2) * k, w: b.w * k, h: b.h * k });
      const state = { ...st, cloud: box(st.cloud), frame: box(st.frame), bar: st.bar * k };
      strands[0].update(state, 1 * k, state.cloud.w * 0.038);
      strands[1].update(state, 5 * k, state.cloud.w * 0.038);
      renderer.render(scene, camera);
    },
    dispose() {
      strands.forEach((s) => s.geo.dispose());
      material.dispose();
      renderer.dispose();
    },
  };
}
