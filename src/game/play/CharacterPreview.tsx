import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { Character } from '@/shared/data/character';
import { drawFigure, FIGURE_PARTS, paintsOf } from '../objects/figure';
import { meshVoxels } from '../objects/mesher';
import { VoxelModel } from '../objects/voxel';

/** The character on its own, drawn only when something changes. `turn` is in degrees. */
export function CharacterPreview({ character, turn, onTurn }: { character: Character; turn: number; onTurn: (degrees: number) => void }) {
  const host = useRef<HTMLDivElement>(null), draw = useRef<(who: Character | null, turn: number) => void>(undefined);
  const drag = useRef<{ x: number; turn: number }>(undefined);
  useEffect(() => {
    let renderer: THREE.WebGLRenderer;
    // Without WebGL the choices still work; there is just no picture.
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch { return; }
    const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400), sun = new THREE.DirectionalLight(0xfff3e0, 2);
    const materials = [new THREE.MeshLambertMaterial({ vertexColors: true }), new THREE.MeshBasicMaterial({ vertexColors: true }), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.5 })];
    const figure = new THREE.Mesh(new THREE.BufferGeometry(), materials);
    sun.position.set(50, 90, 110);
    camera.position.set(0, 60, 150); camera.lookAt(0, 20, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb8aeb8, 2.1), sun, figure);
    host.current!.append(renderer.domElement);
    const render = () => {
      const { clientWidth: w, clientHeight: h } = host.current!;
      if (!w || !h) return;
      // Room for the tallest hat above and the widest wings to the sides.
      const half = Math.max(25, (17 * h) / w);
      Object.assign(camera, { left: (-half * w) / h, right: (half * w) / h, top: half, bottom: -half });
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    draw.current = (who, degrees) => {
      if (who) {
        const m = new VoxelModel(), paints = paintsOf(who);
        for (const { part } of FIGURE_PARTS) drawFigure(m, part, paints, who);
        figure.geometry.dispose();
        figure.geometry = meshVoxels(m, [0, 0, 0]);
      }
      figure.rotation.y = THREE.MathUtils.degToRad(degrees);
      render();
    };
    const watch = new ResizeObserver(render);
    watch.observe(host.current!);
    return () => { watch.disconnect(); draw.current = undefined; figure.geometry.dispose(); materials.forEach((m) => m.dispose()); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); };
  }, []);
  useEffect(() => { draw.current?.(character, turn); }, [character]);
  useEffect(() => { draw.current?.(null, turn); }, [turn]);
  return (
    <div ref={host} className="wardrobe__view" role="img" aria-label="Your character"
      onPointerDown={(e) => { drag.current = { x: e.clientX, turn }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (drag.current) onTurn(drag.current.turn + (e.clientX - drag.current.x) * 0.8); }}
      onPointerUp={() => { drag.current = undefined; }} onPointerCancel={() => { drag.current = undefined; }} />
  );
}
