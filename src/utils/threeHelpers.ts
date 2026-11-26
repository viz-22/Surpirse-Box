import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
): THREE.Texture | null {
  try {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();
    return envTarget.texture;
  } catch {
    return null;
  }
}

export function scheduleSoftwareAfterDraw(
  renderer: THREE.WebGLRenderer,
  onReady: () => void,
  setTimer: (id: number) => void,
): void {
  try {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          setTimer(window.setTimeout(poll, 5));
        } else {
          if (sync) gl.deleteSync(sync);
          setTimer(window.setTimeout(onReady, 80));
        }
      };
      setTimer(window.setTimeout(poll, 5));
      return;
    }
  } catch {
    // Fallback if fenceSync unavailable
  }
  setTimer(window.setTimeout(onReady, 80));
}

export function createBeveledHeartGeometry(scale = 1, depth = 0.22): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const s = 0.55 * scale;
  shape.moveTo(0, s * 0.35);
  shape.bezierCurveTo(s * 0.05, s * 0.92, s * 0.95, s * 0.92, s * 0.95, s * 0.25);
  shape.bezierCurveTo(s * 0.95, -s * 0.25, s * 0.38, -s * 0.55, 0, -s * 0.92);
  shape.bezierCurveTo(-s * 0.38, -s * 0.55, -s * 0.95, -s * 0.25, -s * 0.95, s * 0.25);
  shape.bezierCurveTo(-s * 0.95, s * 0.92, -s * 0.05, s * 0.92, 0, s * 0.35);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth * scale,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.08 * scale,
    bevelThickness: 0.08 * scale,
  });
  geo.center();
  return geo;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(78, 18, 40, 0.36)');
    grad.addColorStop(0.55, 'rgba(78, 18, 40, 0.14)');
    grad.addColorStop(1, 'rgba(78, 18, 40, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
