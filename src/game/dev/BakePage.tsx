import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SAMPLES } from '@/shared/data/samples';
import { OPENING_HOUR, roomAt } from '@/website/components/HeroRoom';
import { RoomEngine } from '../engine/RoomEngine';
import { ASSETS, assetGeometry } from '../objects/registry';

const post = (path: string, blob: Blob | null) => fetch(`/__bake/${path}.webp`, { method: 'POST', body: blob });

async function bakeAssets(log: (s: string) => void) {
  const size = 256;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(size, size);
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight(0xfff3e0, 2);
  sun.castShadow = true;
  sun.shadow.normalBias = 0.5;
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 });
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8aeb8, 2.1), sun, sun.target);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
  const materials = [new THREE.MeshLambertMaterial({ vertexColors: true }), new THREE.MeshBasicMaterial({ vertexColors: true }), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.5 })];
  for (const def of ASSETS) {
    const geometry = assetGeometry(def), mesh = new THREE.Mesh(geometry, materials);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    const box = geometry.boundingBox!, center = box.getCenter(new THREE.Vector3());
    const direction = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(60), THREE.MathUtils.degToRad(def.mount === 'wall' ? 30 : 40));
    camera.position.copy(center).addScaledVector(direction, 300);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    sun.position.copy(center).add(new THREE.Vector3(60, 130, 90));
    sun.target.position.copy(center);
    let half = 0;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const p = new THREE.Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
      half = Math.max(half, Math.abs(p.x), Math.abs(p.y));
    }
    half *= 1.06;
    Object.assign(camera, { left: -half, right: half, top: half, bottom: -half });
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    await post(`assets/${def.id}`, await new Promise((r) => renderer.domElement.toBlob(r, 'image/webp', 0.9)));
    scene.remove(mesh);
    log(`asset ${def.id}: ${geometry.index!.count / 3} triangles`);
  }
  renderer.dispose();
}

/** Dev-only. Re-renders every thumbnail in public/thumbnails from the live models. */
export default function BakePage() {
  const host = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<string[]>([]);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const log = (s: string) => setLines((l) => [...l, s]);
    (async () => {
      const only = new URLSearchParams(location.search).get('only');
      if (only !== 'worlds') await bakeAssets(log);
      if (only !== 'assets') for (const world of [...SAMPLES.map((s) => s.world), { ...roomAt(OPENING_HOUR), id: 'home-night' }]) {
        const engine = new RoomEngine(host.current!, { quality: 'high', reducedMotion: true, transparent: world.id === 'home-night' });
        engine.setWorld(world);
        const t = performance.now();
        const blob = await engine.snapshot(1200, 900);
        await post(`worlds/${world.id}`, blob);
        log(`world ${world.id}: ${Math.round(performance.now() - t)}ms, ${Math.round((blob?.size ?? 0) / 1024)}KB`);
        engine.dispose();
      }
      log('done');
    })().catch((e) => log(`failed: ${e}`));
  }, []);

  return <main style={{ padding: 24 }}><div ref={host} style={{ width: 640, height: 480 }} /><pre id="bake-log">{lines.join('\n')}</pre></main>;
}
