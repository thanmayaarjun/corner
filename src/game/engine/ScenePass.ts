import * as THREE from 'three';
import type { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { Pass } from 'three/examples/jsm/postprocessing/Pass.js';

/**
 * Draws the room with smooth edges and adds corner shading in one step. Only
 * this picture needs multisampling; giving every later effect a multisampled
 * buffer too costs more than the effects themselves.
 */
export class ScenePass extends Pass {
  private target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, resolveDepthBuffer: false });

  constructor(private scene: THREE.Scene, private camera: THREE.Camera, private ao: GTAOPass) { super(); }

  override setSize(width: number, height: number) { this.target.setSize(width, height); }

  override render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget, _read: THREE.WebGLRenderTarget, delta: number, mask: boolean) {
    renderer.autoClear = true;
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene, this.camera);
    this.ao.render(renderer, writeBuffer, this.target, delta, mask);
    renderer.autoClear = true;
  }

  override dispose() { this.target.dispose(); }
}
