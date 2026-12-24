import { Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';

const UP = new Vector3(0, 1, 0);

export function place(x, y, z, scale = 1, turn = 0, lean = 0, stretch = 1) {
  const q = new Quaternion().setFromAxisAngle(UP, turn);
  if (lean) q.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), lean));
  return new Matrix4().compose(new Vector3(x, y, z), q, new Vector3(scale, scale * stretch, scale));
}

/**
 * Instances split into stretches of the valley, so whole stretches can be
 * skipped when they are behind the camera or lost in fog.
 */
export function scatter(geometry, material, matrices, { stretch = 42, reach = 150, cast = false, receive = false, small = false, far, farFrom = 50 } = {}) {
  const group = new Group(); const buckets = new Map(); const p = new Vector3();
  matrices.forEach((m, i) => {
    p.setFromMatrixPosition(m);
    const key = Math.floor(p.z / stretch);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(i);
  });
  for (const ids of buckets.values()) {
    const mesh = new InstancedMesh(geometry, material, ids.length);
    ids.forEach((id, i) => { mesh.setMatrixAt(i, matrices[id]); });
    mesh.castShadow = cast; mesh.receiveShadow = receive;
    mesh.computeBoundingSphere();
    mesh.userData.reach = reach;
    // a simpler shape stands in once the stretch is a long way off
    if (far) Object.assign(mesh.userData, { near: geometry, far, farFrom });
    if (small) mesh.layers.set(1); // left out of reflections
    group.add(mesh);
  }
  return group;
}
