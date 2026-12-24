import { BufferGeometry, Color, Float32BufferAttribute, Quaternion, Vector3 } from 'three';

const UP = new Vector3(0, 1, 0);
const v = () => new Vector3();
const DARK = new Color(0, 0, 0);

/** Collects vertices for one organic mesh: tubes, leaves and lathes. */
export class Builder {
  constructor() { this.position = []; this.color = []; this.emit = []; this.index = []; this.extra = {}; }

  get count() { return this.position.length / 3; }

  vertex(p, color, emit = DARK) {
    this.position.push(p.x, p.y, p.z);
    this.color.push(color.r, color.g, color.b);
    this.emit.push(emit.r, emit.g, emit.b);
    return this.count - 1;
  }

  tri(a, b, c) { this.index.push(a, b, c); }

  quad(a, b, c, d) { this.index.push(a, b, c, a, c, d); }

  /**
   * A tube along points. `radius(t, angle)` and `emit(t, angle)` shape and
   * light it; `color` may be a colour or a function of t.
   */
  tube(points, radius, sides, color, emit) {
    const start = this.count;
    const tangent = v(); const normal = v(); const side = v(); const p = v();
    points.forEach((point, i) => {
      const t = i / (points.length - 1);
      tangent.subVectors(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]).normalize();
      if (i === 0) normal.set(Math.abs(tangent.x) > 0.8 ? 0 : 1, 0, Math.abs(tangent.x) > 0.8 ? 1 : 0);
      normal.addScaledVector(tangent, -normal.dot(tangent)).normalize();
      side.crossVectors(tangent, normal);
      const c = typeof color === 'function' ? color(t) : color;
      for (let k = 0; k < sides; k += 1) {
        const a = (k / sides) * Math.PI * 2;
        const r = radius(t, a);
        p.copy(point).addScaledVector(normal, Math.cos(a) * r).addScaledVector(side, Math.sin(a) * r);
        this.vertex(p, c, emit ? emit(t, a) : DARK);
      }
    });
    for (let i = 0; i < points.length - 1; i += 1) {
      for (let k = 0; k < sides; k += 1) {
        const a = start + i * sides + k; const b = start + i * sides + ((k + 1) % sides);
        this.quad(a, b, b + sides, a + sides);
      }
    }
    return this;
  }

  /** A curved, folded leaf blade growing from `from` along `direction`. */
  blade(from, direction, length, width, { droop = 0.4, fold = 0.25, segments = 4, color, tip = color, rib = DARK, edge = DARK, up = UP }) {
    const start = this.count;
    const d = direction.clone().normalize();
    const side = v().crossVectors(d, up);
    if (side.lengthSq() < 0.001) side.set(1, 0, 0);
    side.normalize();
    const over = v().crossVectors(side, d).normalize();
    const p = v(); const c = new Color(); const e = new Color();
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const w = width * Math.sin(Math.min(0.12 + t * 0.95, 1) * Math.PI) ** 0.75;
      const mid = from.clone().addScaledVector(d, length * t).addScaledVector(UP, -droop * length * t * t);
      c.copy(color).lerp(tip, t);
      for (const s of [-1, 0, 1]) {
        p.copy(mid).addScaledVector(side, s * w).addScaledVector(over, Math.abs(s) * w * fold);
        e.copy(s ? edge : rib).multiplyScalar(0.35 + t * 0.65);
        this.vertex(p, c, e);
      }
    }
    for (let i = 0; i < segments; i += 1) {
      const a = start + i * 3;
      this.quad(a, a + 1, a + 4, a + 3);
      this.quad(a + 1, a + 2, a + 5, a + 4);
    }
    return this;
  }

  /** Surface of revolution from [radius, height] pairs, with optional wobble. */
  lathe(profile, sides, color, emit, { origin = v(), wobble, axis } = {}) {
    const start = this.count; const p = v();
    const q = axis ? new Quaternion().setFromUnitVectors(UP, axis.clone().normalize()) : null;
    profile.forEach(([r, y], i) => {
      const t = i / (profile.length - 1);
      const c = typeof color === 'function' ? color(t) : color;
      for (let k = 0; k < sides; k += 1) {
        const a = (k / sides) * Math.PI * 2; const w = wobble ? wobble(t, a) : 1;
        p.set(Math.cos(a) * r * w, y, Math.sin(a) * r * w);
        if (q) p.applyQuaternion(q);
        this.vertex(p.add(origin), c, emit ? emit(t, a) : DARK);
      }
    });
    for (let i = 0; i < profile.length - 1; i += 1) {
      for (let k = 0; k < sides; k += 1) {
        const a = start + i * sides + k; const b = start + i * sides + ((k + 1) % sides);
        this.quad(a, a + sides, b + sides, b);
      }
    }
    return this;
  }

  blob(center, radius, color, emit = DARK, squash = 1, sides = 7) {
    const profile = [];
    for (let i = 0; i <= 5; i += 1) {
      const a = (i / 5) * Math.PI;
      profile.push([Math.sin(a) * radius + 0.0001, -Math.cos(a) * radius * squash]);
    }
    return this.lathe(profile, sides, color, () => emit, { origin: center });
  }

  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.position, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.color, 3));
    g.setAttribute('emit', new Float32BufferAttribute(this.emit, 3));
    for (const [name, data] of Object.entries(this.extra)) g.setAttribute(name, new Float32BufferAttribute(data, 1));
    g.setIndex(this.index);
    g.computeVertexNormals();
    const n = g.attributes.normal;
    for (let i = 0; i < n.count; i += 1) if (n.getX(i) ** 2 + n.getY(i) ** 2 + n.getZ(i) ** 2 < 0.5) n.setXYZ(i, 0, 1, 0);
    return g;
  }
}
