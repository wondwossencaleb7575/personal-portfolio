/**
 * Procedural geometry for "The Origin", the hero object.
 * Everything is generated in code: no model files to download, license
 * or decompress, and every part can scale with the quality tier.
 *
 * Callers own the returned geometries and must dispose them.
 */
import {
  BufferGeometry,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Path,
  QuadraticBezierCurve3,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";

/** Deterministic PRNG (mulberry32) so the object is identical on every load. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Position hash in [0, 1). Equal positions give equal values, so shared vertices never tear. */
function hash3(x: number, y: number, z: number) {
  const s = Math.sin(Math.round(x * 1e4) * 12.9898 + Math.round(y * 1e4) * 78.233 + Math.round(z * 1e4) * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * The core: an elongated, irregular crystal. An icosahedron whose vertices
 * are pushed in and out by a position hash, stretched on Y and given a slight
 * twist, then flat-shaded so every facet catches light differently.
 */
export function createCrystalGeometry(radius = 0.62): BufferGeometry {
  const geometry = new IcosahedronGeometry(radius, 1); // non-indexed: flat facets
  const position = geometry.getAttribute("position");
  const v = new Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    const n = hash3(v.x, v.y, v.z);
    v.multiplyScalar(0.84 + n * 0.32);
    v.y *= 1.55;
    const twist = v.y * 0.35;
    const x = v.x * Math.cos(twist) - v.z * Math.sin(twist);
    const z = v.x * Math.sin(twist) + v.z * Math.cos(twist);
    position.setXYZ(i, x, v.y, z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Blade outline control points, in the blade's local space (root at x = 0). */
const BLADE = {
  length: 1.12,
  rootHalfWidth: 0.26,
  depth: 0.05,
};

/**
 * One iris blade: a swept, asymmetric crescent with a machined slot near the
 * root, extruded with a fine bevel so its edges pick up highlights.
 */
export function createBladeGeometry(curveSegments = 18): BufferGeometry {
  const { length, rootHalfWidth: w, depth } = BLADE;
  const shape = new Shape();
  // A petal swept to one side: full belly below, straighter spine above,
  // a clipped tip — reads as machined, not organic.
  shape.moveTo(0, -w * 0.8);
  shape.quadraticCurveTo(length * 0.42, -w * 1.9, length * 0.96, -w * 0.32);
  shape.lineTo(length, -w * 0.05);
  shape.lineTo(length * 0.9, w * 0.22);
  shape.quadraticCurveTo(length * 0.5, w * 0.7, 0, w * 0.8);
  shape.lineTo(0, -w * 0.8);

  // Machined slot along the spine.
  const slot = new Path();
  slot.moveTo(0.2, -0.04);
  slot.lineTo(0.66, -0.09);
  slot.lineTo(0.66, -0.055);
  slot.lineTo(0.2, -0.005);
  slot.lineTo(0.2, -0.04);
  shape.holes.push(slot);

  const geometry = new ExtrudeGeometry(shape, {
    depth,
    curveSegments,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

/** A hairline tube tracing the blade's upper edge on its front face — the emissive accent. */
export function createBladeEdgeGeometry(): BufferGeometry {
  const { length, rootHalfWidth: w, depth } = BLADE;
  const z = depth / 2 + 0.014;
  const curve = new QuadraticBezierCurve3(
    new Vector3(length * 0.9, w * 0.2, z),
    new Vector3(length * 0.5, w * 0.66, z),
    new Vector3(0.06, w * 0.76, z),
  );
  return new TubeGeometry(curve, 28, 0.0065, 4, false);
}

/** A broken orbital ring (partial torus). */
export function createRingGeometry(radius: number, tube: number, arc: number, segments: number): BufferGeometry {
  return new TorusGeometry(radius, tube, 6, segments, arc);
}

/** The geodesic lattice revealed during the transformation stage. */
export function createLatticeGeometry(radius = 2.7): BufferGeometry {
  const source = new IcosahedronGeometry(radius, 1);
  const edges = new EdgesGeometry(source, 1);
  source.dispose();
  return edges;
}

/**
 * Dust: points in a thick spherical shell around the object, flattened
 * slightly so the field reads as depth rather than a ball.
 */
export function createParticleGeometry(count: number, seed = 7): BufferGeometry {
  const random = seededRandom(seed);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = random() * 2 - 1;
    const theta = random() * Math.PI * 2;
    const r = 3.2 + Math.pow(random(), 0.7) * 7.5;
    const s = Math.sqrt(1 - u * u);
    positions[i * 3] = r * s * Math.cos(theta);
    positions[i * 3 + 1] = r * u * 0.62;
    positions[i * 3 + 2] = r * s * Math.sin(theta);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}
