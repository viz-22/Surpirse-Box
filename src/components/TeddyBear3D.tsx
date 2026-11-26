import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Heart } from 'lucide-react';
import type { TeddyMood } from '../utils/proposalLogic';
import {
  applyStudioEnvironment,
  createBeveledHeartGeometry,
  createRadialShadowTexture,
  detectSoftwareGl,
  scheduleSoftwareAfterDraw,
} from '../utils/threeHelpers';

interface TeddyBear3DProps {
  mood: TeddyMood;
  paused?: boolean;
  caption?: string;
  className?: string;
}

export function TeddyBear3D({
  mood,
  paused = false,
  caption,
  className = '',
}: TeddyBear3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const moodRef = useRef<TeddyMood>(mood);
  const pausedRef = useRef<boolean>(paused);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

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
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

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

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 1.35, 5.1);
    camera.lookAt(0, 0.95, 0);

    // Three-point warm/cool lighting
    const hemi = new THREE.HemisphereLight(0xfbe7ef, 0x6e3a4e, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1e6, 2.0);
    keyLight.position.set(3.2, 5.2, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.5;
      keyLight.shadow.camera.right = 2.5;
      keyLight.shadow.camera.top = 3;
      keyLight.shadow.camera.bottom = -2;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeae3f8, 1.15);
    rimLight.position.set(-3.5, 2.8, -3.2);
    scene.add(rimLight);

    // Contact shadow disc
    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.75,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    // Materials
    const furMat = new THREE.MeshPhysicalMaterial({
      color: 0xc98a5b,
      roughness: 0.82,
      metalness: 0.02,
      sheen: 0.9,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xfdece2),
    });

    const creamMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbe7d8,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.7,
      sheenColor: new THREE.Color(0xfffbf8),
    });

    const innerEarMat = new THREE.MeshStandardMaterial({
      color: 0xf4a8be,
      roughness: 0.78,
      metalness: 0.02,
    });

    const eyeMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e0e14,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const blushMat = new THREE.MeshStandardMaterial({
      color: 0xf27d9d,
      roughness: 0.9,
      transparent: true,
      opacity: 0.65,
    });

    const heartMat = new THREE.MeshPhysicalMaterial({
      color: 0xd91c49,
      emissive: 0x6b0b24,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    });

    const tearMat = new THREE.MeshPhysicalMaterial({
      color: 0x8ad8ff,
      emissive: 0x2c82b8,
      emissiveIntensity: 0.35,
      roughness: 0.1,
      transparent: true,
      opacity: 0.85,
    });

    // Composite Teddy Group (grounded at y = 0)
    const teddyRoot = new THREE.Group();
    scene.add(teddyRoot);

    const bodyGroup = new THREE.Group();
    teddyRoot.add(bodyGroup);

    // Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.76, 28, 24), furMat);
    torso.scale.set(1.0, 1.08, 0.92);
    torso.position.set(0, 0.82, 0);
    torso.castShadow = !isSoftwareGl;
    bodyGroup.add(torso);

    // Cream tummy patch
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 20), creamMat);
    belly.scale.set(0.92, 0.98, 0.48);
    belly.position.set(0, 0.8, 0.45);
    bodyGroup.add(belly);

    // Stubby plush legs & feet
    const legGeo = new THREE.SphereGeometry(0.32, 20, 18);
    const pawPadGeo = new THREE.SphereGeometry(0.18, 16, 14);
    [-0.44, 0.44].forEach((xOffset) => {
      const leg = new THREE.Mesh(legGeo, furMat);
      leg.scale.set(0.95, 0.82, 1.25);
      leg.position.set(xOffset, 0.27, 0.34);
      leg.castShadow = !isSoftwareGl;
      bodyGroup.add(leg);

      const pad = new THREE.Mesh(pawPadGeo, creamMat);
      pad.scale.set(1, 0.9, 0.35);
      pad.position.set(xOffset, 0.25, 0.72);
      bodyGroup.add(pad);
    });

    // Head Group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.72, 0.04);
    bodyGroup.add(headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.68, 30, 26), furMat);
    head.scale.set(1.08, 0.98, 0.98);
    head.castShadow = !isSoftwareGl;
    headGroup.add(head);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.24, 20, 18);
    const innerEarGeo = new THREE.SphereGeometry(0.14, 16, 14);
    [-0.54, 0.54].forEach((xOff) => {
      const ear = new THREE.Mesh(earGeo, furMat);
      ear.scale.set(1, 1, 0.55);
      ear.position.set(xOff, 0.52, -0.05);
      headGroup.add(ear);

      const inner = new THREE.Mesh(innerEarGeo, innerEarMat);
      inner.scale.set(1, 1, 0.38);
      inner.position.set(xOff, 0.52, 0.05);
      headGroup.add(inner);
    });

    // Snout / Muzzle + Nose
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.27, 22, 18), creamMat);
    muzzle.scale.set(1.18, 0.88, 0.85);
    muzzle.position.set(0, -0.11, 0.56);
    headGroup.add(muzzle);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 14), eyeMat);
    nose.scale.set(1.25, 0.85, 0.8);
    nose.position.set(0, -0.02, 0.79);
    headGroup.add(nose);

    // Expressive Blinking Eyes + Catchlights
    const eyeGeo = new THREE.SphereGeometry(0.085, 18, 16);
    const catchGeo = new THREE.SphereGeometry(0.028, 10, 10);
    const leftEye = new THREE.Group();
    leftEye.position.set(-0.24, 0.12, 0.58);
    const rightEye = new THREE.Group();
    rightEye.position.set(0.24, 0.12, 0.58);

    [leftEye, rightEye].forEach((eyeGrp) => {
      const eyeball = new THREE.Mesh(eyeGeo, eyeMat);
      eyeball.scale.set(1, 1.12, 0.7);
      eyeGrp.add(eyeball);

      const catchDot = new THREE.Mesh(catchGeo, catchlightMat);
      catchDot.position.set(0.024, 0.032, 0.055);
      eyeGrp.add(catchDot);
      headGroup.add(eyeGrp);
    });

    // Eyebrows
    const browGeo = new THREE.CapsuleGeometry(0.028, 0.12, 4, 8);
    const leftBrow = new THREE.Mesh(browGeo, eyeMat);
    leftBrow.position.set(-0.24, 0.27, 0.59);
    leftBrow.rotation.z = Math.PI / 2;
    headGroup.add(leftBrow);

    const rightBrow = new THREE.Mesh(browGeo, eyeMat);
    rightBrow.position.set(0.24, 0.27, 0.59);
    rightBrow.rotation.z = Math.PI / 2;
    headGroup.add(rightBrow);

    // Blush cheeks
    const cheekGeo = new THREE.SphereGeometry(0.11, 14, 12);
    [-0.38, 0.38].forEach((xOff) => {
      const cheek = new THREE.Mesh(cheekGeo, blushMat);
      cheek.scale.set(1.2, 0.75, 0.35);
      cheek.position.set(xOff, -0.06, 0.54);
      headGroup.add(cheek);
    });

    // Tear droplets (visible only when mood === 'crying')
    const tearGeo = new THREE.SphereGeometry(0.048, 12, 10);
    const leftTear = new THREE.Mesh(tearGeo, tearMat);
    leftTear.scale.set(0.85, 1.35, 0.85);
    leftTear.position.set(-0.26, -0.04, 0.63);
    leftTear.visible = false;
    headGroup.add(leftTear);

    const rightTear = new THREE.Mesh(tearGeo, tearMat);
    rightTear.scale.set(0.85, 1.35, 0.85);
    rightTear.position.set(0.26, -0.04, 0.63);
    rightTear.visible = false;
    headGroup.add(rightTear);

    // Articulated Arms + Glowing 3D Heart
    const armGeo = new THREE.CapsuleGeometry(0.18, 0.44, 8, 14);
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.62, 1.08, 0.14);
    const leftArmMesh = new THREE.Mesh(armGeo, furMat);
    leftArmMesh.position.set(0.12, -0.18, 0.22);
    leftArmMesh.rotation.set(0.55, 0, 0.52);
    leftArmMesh.castShadow = !isSoftwareGl;
    leftArm.add(leftArmMesh);
    bodyGroup.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.62, 1.08, 0.14);
    const rightArmMesh = new THREE.Mesh(armGeo, furMat);
    rightArmMesh.position.set(-0.12, -0.18, 0.22);
    rightArmMesh.rotation.set(0.55, 0, -0.52);
    rightArmMesh.castShadow = !isSoftwareGl;
    rightArm.add(rightArmMesh);
    bodyGroup.add(rightArm);

    const heartGroup = new THREE.Group();
    heartGroup.position.set(0, 0.92, 0.86);
    const heartGeo = createBeveledHeartGeometry(0.62, 0.22);
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    heartGroup.add(heartMesh);
    bodyGroup.add(heartGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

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
    let nextBlinkAt = 2.6;

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const delta = Math.min((nowMs - lastMs) / 1000, 0.08);
      lastMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;
      const activeMood = moodRef.current;
      const isPaused = pausedRef.current;

      if (!isPaused) {
        // Gentle breathing
        const breath = Math.sin(elapsed * 2.2) * 0.025;
        torso.scale.set(1.0 + breath * 0.4, 1.08 + breath, 0.92 + breath * 0.4);

        // Blinking every ~3.4s
        if (elapsed > nextBlinkAt) {
          const blinkPhase = (elapsed - nextBlinkAt) / 0.16;
          if (blinkPhase <= 1) {
            const eyeScaleY = Math.max(0.12, Math.abs(Math.cos(blinkPhase * Math.PI)));
            leftEye.scale.y = eyeScaleY;
            rightEye.scale.y = eyeScaleY;
          } else {
            leftEye.scale.y = 1;
            rightEye.scale.y = 1;
            nextBlinkAt = elapsed + 2.8 + (elapsed % 1.4);
          }
        }

        // Mood-driven body, head, brows, arms & heart targets
        let targetJumpY = 0;
        let targetHeadTiltX = pointerRef.current.y * -0.14;
        let targetHeadTiltY = pointerRef.current.x * 0.24;
        let targetHeadRollZ = 0;
        let targetLeftBrowZ = Math.PI / 2;
        let targetRightBrowZ = Math.PI / 2;
        let targetArmRaise = 0;
        let targetHeartY = 0.92;
        let targetHeartScale = 1 + Math.sin(elapsed * 3.1) * 0.05;

        if (activeMood === 'celebrating') {
          targetJumpY = Math.abs(Math.sin(elapsed * 5.2)) * 0.34;
          targetHeadRollZ = Math.sin(elapsed * 5.2) * 0.12;
          targetArmRaise = 0.55;
          targetHeartY = 1.48 + Math.sin(elapsed * 5.2) * 0.12;
          targetHeartScale = 1.24 + Math.sin(elapsed * 6) * 0.08;
          teddyRoot.rotation.y = THREE.MathUtils.damp(
            teddyRoot.rotation.y,
            Math.sin(elapsed * 2.4) * 0.35,
            5,
            delta,
          );
        } else if (activeMood === 'hugging') {
          targetJumpY = Math.sin(elapsed * 2.5) * 0.05;
          targetHeadRollZ = 0.09;
          targetArmRaise = 0.18;
          targetHeartY = 0.98;
          targetHeartScale = 1.15 + Math.sin(elapsed * 3.5) * 0.06;
          teddyRoot.rotation.y = THREE.MathUtils.damp(teddyRoot.rotation.y, 0, 5, delta);
        } else if (activeMood === 'crying') {
          targetHeadTiltX = 0.24;
          targetHeadRollZ = Math.sin(elapsed * 9) * 0.05;
          targetLeftBrowZ = Math.PI / 2 + 0.36;
          targetRightBrowZ = Math.PI / 2 - 0.36;
          targetArmRaise = -0.12;
          targetHeartY = 0.82;
          teddyRoot.rotation.y = THREE.MathUtils.damp(
            teddyRoot.rotation.y,
            Math.sin(elapsed * 12) * 0.06,
            8,
            delta,
          );
        } else if (activeMood === 'sad' || activeMood === 'nervous') {
          targetHeadTiltX = 0.14;
          targetLeftBrowZ = Math.PI / 2 + 0.24;
          targetRightBrowZ = Math.PI / 2 - 0.24;
          targetHeartY = 0.86;
          teddyRoot.rotation.y = THREE.MathUtils.damp(
            teddyRoot.rotation.y,
            pointerRef.current.x * 0.14,
            4,
            delta,
          );
        } else {
          // hopeful
          teddyRoot.rotation.y = THREE.MathUtils.damp(
            teddyRoot.rotation.y,
            pointerRef.current.x * 0.18,
            4,
            delta,
          );
        }

        bodyGroup.position.y = THREE.MathUtils.damp(bodyGroup.position.y, targetJumpY, 8, delta);
        headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, targetHeadTiltX, 6, delta);
        headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, targetHeadTiltY, 6, delta);
        headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, targetHeadRollZ, 6, delta);
        leftBrow.rotation.z = THREE.MathUtils.damp(leftBrow.rotation.z, targetLeftBrowZ, 7, delta);
        rightBrow.rotation.z = THREE.MathUtils.damp(rightBrow.rotation.z, targetRightBrowZ, 7, delta);
        leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -targetArmRaise, 6, delta);
        rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -targetArmRaise, 6, delta);
        heartGroup.position.y = THREE.MathUtils.damp(heartGroup.position.y, targetHeartY, 6, delta);
        heartGroup.scale.setScalar(
          THREE.MathUtils.damp(heartGroup.scale.x, targetHeartScale, 6, delta),
        );
        heartMesh.rotation.y = Math.sin(elapsed * 1.8) * 0.18;

        // Crying tear droplets animation
        const crying = activeMood === 'crying';
        leftTear.visible = crying;
        rightTear.visible = crying;
        if (crying) {
          const drop = (elapsed * 1.6) % 1;
          leftTear.position.y = -0.02 - drop * 0.34;
          rightTear.position.y = -0.02 - ((drop + 0.35) % 1) * 0.34;
        }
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
      window.removeEventListener('pointermove', handlePointerMove);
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
      <div
        className={`flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-[#FBE7EF] to-[#FDECE2] p-6 text-center ${className}`}
      >
        <Heart className="mb-2 h-14 w-14 fill-[#C81E4A] text-[#C81E4A]" />
        {caption ? (
          <p className="font-display text-lg font-semibold text-[#4E1228]">{caption}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <div
        ref={mountRef}
        data-testid="teddy-3d-canvas"
        data-mood={mood}
        aria-label="Cute 3D teddy bear holding a glowing red heart"
        className="h-[200px] w-full sm:h-[290px]"
      />
      {caption ? (
        <div className="pointer-events-none -mt-3 rounded-xl border border-[#E7C8D2] bg-[#FFFBF8]/95 px-4 py-1 text-center shadow-sm sm:py-1.5">
          <span className="font-display text-xs font-semibold text-[#7C1D3D] sm:text-sm">{caption}</span>
        </div>
      ) : null}
    </div>
  );
}
