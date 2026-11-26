import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Gift, Sparkles } from 'lucide-react';
import {
  applyStudioEnvironment,
  createBeveledHeartGeometry,
  createRadialShadowTexture,
  detectSoftwareGl,
  scheduleSoftwareAfterDraw,
} from '../utils/threeHelpers';

interface SecretGift3DProps {
  opened: boolean;
  shaking: boolean;
  paused: boolean;
  onTriggerOpen: () => void;
}

export function SecretGift3D({
  opened,
  shaking,
  paused,
  onTriggerOpen,
}: SecretGift3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const openedRef = useRef(opened);
  const shakingRef = useRef(shaking);
  const pausedRef = useRef(paused);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    openedRef.current = opened;
  }, [opened]);

  useEffect(() => {
    shakingRef.current = shaking;
  }, [shaking]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 240);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(0, 1.85, 4.4);
    camera.lookAt(0, 0.72, 0);

    const hemi = new THREE.HemisphereLight(0xfffbf8, 0x7c1d3d, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff3e6, 2.0);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeae3f8, 1.1);
    rimLight.position.set(-3, 3, -3);
    scene.add(rimLight);

    // Contact shadow
    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 2.8),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.7,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    const boxMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4a8be,
      roughness: 0.62,
      metalness: 0.05,
      sheen: 0.75,
      sheenColor: new THREE.Color(0xfbe7ef),
    });

    const lidMat = new THREE.MeshPhysicalMaterial({
      color: 0xe684a3,
      roughness: 0.55,
      metalness: 0.06,
    });

    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xd89a8e,
      roughness: 0.24,
      metalness: 0.78,
      clearcoat: 0.6,
    });

    const heartMat = new THREE.MeshPhysicalMaterial({
      color: 0xc81e4a,
      emissive: 0x6b0b24,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      clearcoat: 1.0,
    });

    const sparkleMat = new THREE.MeshStandardMaterial({
      color: 0xf4c977,
      emissive: 0xd4a359,
      emissiveIntensity: 0.7,
      roughness: 0.2,
      metalness: 0.75,
    });

    const giftRoot = new THREE.Group();
    scene.add(giftRoot);

    // Box base
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.05, 1.45), boxMat);
    base.position.y = 0.54;
    giftRoot.add(base);

    // Satin ribbon bands around base
    const bandA = new THREE.Mesh(new THREE.BoxGeometry(1.49, 1.06, 0.22), ribbonMat);
    bandA.position.y = 0.54;
    giftRoot.add(bandA);

    const bandB = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.06, 1.49), ribbonMat);
    bandB.position.y = 0.54;
    giftRoot.add(bandB);

    // Hinged Lid Group pivoted at back edge
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 1.08, -0.76);
    giftRoot.add(lidPivot);

    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.26, 1.56), lidMat);
    lidMesh.position.set(0, 0.12, 0.76);
    lidPivot.add(lidMesh);

    const lidBandA = new THREE.Mesh(new THREE.BoxGeometry(1.59, 0.28, 0.23), ribbonMat);
    lidBandA.position.set(0, 0.12, 0.76);
    lidPivot.add(lidBandA);

    const lidBandB = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.28, 1.59), ribbonMat);
    lidBandB.position.set(0, 0.12, 0.76);
    lidPivot.add(lidBandB);

    // Bow loops on lid top
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.3, 0.76);
    lidPivot.add(bowGroup);
    const loopGeo = new THREE.TorusGeometry(0.2, 0.055, 10, 24);
    [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((ang) => {
      const loop = new THREE.Mesh(loopGeo, ribbonMat);
      loop.rotation.y = ang;
      loop.rotation.x = Math.PI / 3;
      loop.position.set(Math.sin(ang) * 0.14, 0.05, Math.cos(ang) * 0.14);
      bowGroup.add(loop);
    });

    // Emerging Hearts & Sparkles inside gift
    const emergingGroup = new THREE.Group();
    emergingGroup.position.set(0, 0.75, 0);
    giftRoot.add(emergingGroup);

    const miniHeartGeo = createBeveledHeartGeometry(0.32, 0.15);
    const sparkleGeo = new THREE.OctahedronGeometry(0.09, 0);

    const floaters: { mesh: THREE.Mesh; phase: number; radius: number; speed: number }[] = [];
    for (let i = 0; i < 8; i += 1) {
      const isHeart = i % 2 === 0;
      const mesh = new THREE.Mesh(isHeart ? miniHeartGeo : sparkleGeo, isHeart ? heartMat : sparkleMat);
      mesh.scale.setScalar(0.01);
      emergingGroup.add(mesh);
      floaters.push({
        mesh,
        phase: (i / 8) * Math.PI * 2,
        radius: 0.22 + (i % 3) * 0.22,
        speed: 1.4 + (i % 3) * 0.35,
      });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 200);
      const h = Math.max(container.clientHeight, 200);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let disposed = false;
    const startMs = performance.now();
    let lastMs = startMs;

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const delta = Math.min((nowMs - lastMs) / 1000, 0.08);
      lastMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;
      const isOpened = openedRef.current;
      const isShaking = shakingRef.current;
      const isPaused = pausedRef.current;

      if (!isPaused) {
        if (isShaking) {
          giftRoot.rotation.z = Math.sin(elapsed * 32) * 0.12;
          giftRoot.position.y = Math.abs(Math.sin(elapsed * 22)) * 0.12;
        } else {
          giftRoot.rotation.z = THREE.MathUtils.damp(giftRoot.rotation.z, 0, 8, delta);
          giftRoot.position.y = THREE.MathUtils.damp(
            giftRoot.position.y,
            isOpened ? 0 : Math.sin(elapsed * 2.2) * 0.04,
            6,
            delta,
          );
          giftRoot.rotation.y = THREE.MathUtils.damp(
            giftRoot.rotation.y,
            isOpened ? 0.28 : Math.sin(elapsed * 0.9) * 0.22,
            4,
            delta,
          );
        }

        // Lid opens & bow unties/scales down gracefully
        const targetLidRot = isOpened ? -Math.PI * 0.58 : 0;
        lidPivot.rotation.x = THREE.MathUtils.damp(lidPivot.rotation.x, targetLidRot, 5.5, delta);

        const targetBowScale = isOpened ? 0.45 : 1;
        bowGroup.scale.setScalar(THREE.MathUtils.damp(bowGroup.scale.x, targetBowScale, 6, delta));
        bowGroup.rotation.y = isOpened ? elapsed * 0.8 : 0;

        floaters.forEach((f) => {
          const targetS = isOpened ? 1 : 0.001;
          f.mesh.scale.setScalar(THREE.MathUtils.damp(f.mesh.scale.x, targetS, 5, delta));
          if (isOpened) {
            const t = elapsed * f.speed + f.phase;
            f.mesh.position.x = Math.cos(t) * f.radius;
            f.mesh.position.z = Math.sin(t) * f.radius;
            f.mesh.position.y = 0.45 + ((t * 0.35) % 1.15);
            f.mesh.rotation.y = t * 1.3;
          }
        });
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleSoftwareAfterDraw(
          renderer,
          () => {
            if (!disposed) tick();
          },
          (id) => {
            frameId = id;
          },
        );
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      if (envTex) envTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, []);

  if (webglFailed) {
    return (
      <button
        type="button"
        onClick={onTriggerOpen}
        className="flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#FBE7EF] to-[#EAE3F8] p-6"
      >
        <Gift className="mb-2 h-14 w-14 text-[#C81E4A]" />
        <span className="font-display text-base font-semibold text-[#4E1228]">
          {opened ? 'Gift Opened ✨' : 'Tap to Open Your Gift'}
        </span>
      </button>
    );
  }

  return (
    <div className="relative flex flex-col items-center">
      <div
        ref={mountRef}
        onClick={onTriggerOpen}
        data-testid="gift-3d-canvas"
        data-opened={opened ? 'true' : 'false'}
        role="presentation"
        className="h-64 w-full cursor-pointer sm:h-72"
      />
      <button
        type="button"
        onClick={onTriggerOpen}
        className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#7C1D3D] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(124,29,61,0.5)] transition-colors hover:bg-[#5E142D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D3D] whitespace-nowrap"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>{opened ? 'Celebrate Gift Again' : 'Open Your Secret Gift'}</span>
      </button>
    </div>
  );
}
