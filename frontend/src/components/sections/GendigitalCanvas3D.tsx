import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme } from '@/lib/theme';

/**
 * Geometri huruf "G" sesuai proporsi logo resmi Gendigital.id:
 * - Potongan vertikal atas tepat di tengah (x = 0)
 * - Palang horizontal kanan sejajar dengan tepi kiri piksel bawah-kiri dan tepi luar lingkaran
 */
function createOfficialGShape(): THREE.Shape {
  const R = 1.24; // radius luar
  const r = 0.68; // radius dalam (lebar batang 0.56)
  const topCutX = 0.0;
  const barTopY = 0.16;
  const barBottomY = -0.34;
  const barInnerX = 0.22;

  const startOuterAngle = Math.acos(topCutX / R); // tepat 90Â° (atas)
  const endOuterAngle = Math.PI * 2 + Math.asin(barTopY / R);

  const startInnerAngle = -Math.asin(Math.abs(barBottomY) / r);
  const endInnerAngle = Math.acos(topCutX / r) - Math.PI * 2;

  const xInnerBar = Math.sqrt(r * r - barBottomY * barBottomY);

  const shape = new THREE.Shape();
  shape.absarc(0, 0, R, startOuterAngle, endOuterAngle, false);
  shape.lineTo(barInnerX, barTopY);
  shape.lineTo(barInnerX, barBottomY);
  shape.lineTo(xInnerBar, barBottomY);
  shape.absarc(0, 0, r, startInnerAngle, endInnerAngle, true);
  shape.closePath();

  return shape;
}

/**
 * Persegi tajam untuk 3 piksel resmi Gendigital.id.
 */
function createCrispPixelShape(size: number): THREE.Shape {
  const half = size / 2;
  const s = new THREE.Shape();
  s.moveTo(-half, -half);
  s.lineTo(half, -half);
  s.lineTo(half, half);
  s.lineTo(-half, half);
  s.closePath();
  return s;
}

/**
 * Kanvas WebGL Three.js untuk Logo Inisial 3D Resmi Gendigital.id (G + 3 Piksel).
 * - Mode terang: menampilkan logo gelap (G #0B1844, piksel #1E6BFF & #42B0FF).
 * - Mode gelap: menampilkan logo terang (G #FFFFFF, piksel #1E6BFF & #00A8FF).
 * - Batas putar simetris kiriâ€“kanan & atasâ€“bawah (Â±20Â°), kembali lurus ke depan (0Â°) saat kursor keluar.
 */
export default function GendigitalCanvas3D() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Refs material untuk pergantian warna tema secara instan tanpa rebuild scene
  const materialsRef = useRef<{
    gFace: THREE.MeshStandardMaterial;
    gSide: THREE.MeshStandardMaterial;
    topPixelFace: THREE.MeshStandardMaterial;
    topPixelSide: THREE.MeshStandardMaterial;
    renderNow: () => void;
  } | null>(null);

  useEffect(() => {
    const mats = materialsRef.current;
    if (!mats) return;

    const isDark = theme === 'dark';
    mats.gFace.color.setHex(isDark ? 0xffffff : 0x0b1844);
    mats.gFace.emissive.setHex(isDark ? 0x1e293b : 0x000000);
    mats.gFace.emissiveIntensity = isDark ? 0.12 : 0;

    mats.gSide.color.setHex(isDark ? 0xcbd5e1 : 0x152a68);
    mats.gSide.emissive.setHex(isDark ? 0x334155 : 0x060f2e);
    mats.gSide.emissiveIntensity = 0.2;

    mats.topPixelFace.color.setHex(isDark ? 0x00a8ff : 0x42b0ff);
    mats.topPixelSide.color.setHex(isDark ? 0x0284c7 : 0x1d8cf8);

    mats.renderNow();
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isInitialDark = document.documentElement.dataset.theme === 'dark';

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 0, 5.25);
    camera.lookAt(0, 0, 0);

    // Pencahayaan bersih & merata agar tampak depan persis warna resmi logo,
    // sementara sisi ekstrusi tetap memiliki bayangan 3D halus saat diputar.
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(3, 4, 6);
    scene.add(keyLight);

    const sideLight = new THREE.DirectionalLight(0xe0f2fe, 0.45);
    sideLight.position.set(-4, -2, 3);
    scene.add(sideLight);

    const logoGroup = new THREE.Group();
    scene.add(logoGroup);

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];

    // 1. Huruf "G" 3D (tampak depan tajam & rata seperti logo asli, tebal 3D proporsional)
    const gDepth = 0.36;
    const gGeometry = new THREE.ExtrudeGeometry(createOfficialGShape(), {
      depth: gDepth,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 64,
    });
    gGeometry.translate(0, 0, -gDepth / 2);
    disposableGeometries.push(gGeometry);

    const gFaceMat = new THREE.MeshStandardMaterial({
      color: isInitialDark ? 0xffffff : 0x0b1844,
      emissive: isInitialDark ? 0x1e293b : 0x000000,
      emissiveIntensity: isInitialDark ? 0.12 : 0,
      roughness: 0.42,
      metalness: 0.08,
    });

    const gSideMat = new THREE.MeshStandardMaterial({
      color: isInitialDark ? 0xcbd5e1 : 0x152a68,
      emissive: isInitialDark ? 0x334155 : 0x060f2e,
      emissiveIntensity: 0.2,
      roughness: 0.32,
      metalness: 0.18,
    });

    disposableMaterials.push(gFaceMat, gSideMat);

    const gMesh = new THREE.Mesh(gGeometry, [gFaceMat, gSideMat]);
    logoGroup.add(gMesh);

    // 2. Tiga Kotak Piksel Resmi (tajam, rata, sejajar persis dengan palang kanan huruf G)
    const pixelSize = 0.46;
    const pixelGap = 0.08;
    const pixelDepth = 0.34;
    const pixelGeo = new THREE.ExtrudeGeometry(createCrispPixelShape(pixelSize), {
      depth: pixelDepth,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    pixelGeo.translate(0, 0, -pixelDepth / 2);
    disposableGeometries.push(pixelGeo);

    const royalFaceMat = new THREE.MeshStandardMaterial({
      color: 0x1e6bff,
      roughness: 0.35,
      metalness: 0.06,
    });
    const royalSideMat = new THREE.MeshStandardMaterial({
      color: 0x134ec4,
      roughness: 0.32,
      metalness: 0.14,
    });

    const topPixelFaceMat = new THREE.MeshStandardMaterial({
      color: isInitialDark ? 0x00a8ff : 0x42b0ff,
      roughness: 0.32,
      metalness: 0.06,
    });
    const topPixelSideMat = new THREE.MeshStandardMaterial({
      color: isInitialDark ? 0x0284c7 : 0x1d8cf8,
      roughness: 0.3,
      metalness: 0.14,
    });

    disposableMaterials.push(royalFaceMat, royalSideMat, topPixelFaceMat, topPixelSideMat);

    const leftPixelX = 0.22 + pixelSize / 2; // sejajar tepi kiri palang horizontal G
    const rightPixelX = leftPixelX + pixelSize + pixelGap; // sejajar tepi kanan luar G
    const bottomPixelY = 0.16 + pixelGap + pixelSize / 2; // tepat di atas palang horizontal G
    const topPixelY = bottomPixelY + pixelSize + pixelGap;

    const pixelLeft = new THREE.Mesh(pixelGeo, [royalFaceMat, royalSideMat]);
    pixelLeft.position.set(leftPixelX, bottomPixelY, 0);
    logoGroup.add(pixelLeft);

    const pixelRight = new THREE.Mesh(pixelGeo, [royalFaceMat, royalSideMat]);
    pixelRight.position.set(rightPixelX, bottomPixelY, 0);
    logoGroup.add(pixelRight);

    const pixelTop = new THREE.Mesh(pixelGeo, [topPixelFaceMat, topPixelSideMat]);
    pixelTop.position.set(rightPixelX, topPixelY, 0);
    logoGroup.add(pixelTop);

    // Sedikit diperbesar & dipusatkan rapi
    logoGroup.scale.setScalar(1.08);
    logoGroup.position.set(-0.02, -0.02, 0);

    materialsRef.current = {
      gFace: gFaceMat,
      gSide: gSideMat,
      topPixelFace: topPixelFaceMat,
      topPixelSide: topPixelSideMat,
      renderNow: () => renderer.render(scene, camera),
    };

    // State interaksi kursor: batas putar simetris kiriâ€“kanan & atasâ€“bawah (Â±20Â°),
    // kembali lurus menghadap depan (0Â°) saat kursor keluar area logo.
    const MAX_ROTATION = 0.35;
    let isPointerInside = false;
    let isDragging = false;
    let hoverTargetY = 0;
    let hoverTargetX = 0;
    let dragOffsetY = 0;
    let dragOffsetX = 0;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartOffsetY = 0;
    let dragStartOffsetX = 0;

    let currentRotY = 0;
    let currentRotX = 0;

    let isVisible = true;
    let isTabActive = !document.hidden;
    let rafId = 0;
    const clock = new THREE.Clock();

    const clampAngle = (v: number) => Math.max(-MAX_ROTATION, Math.min(MAX_ROTATION, v));

    const onPointerEnter = () => {
      isPointerInside = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      isPointerInside = true;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartOffsetY = dragOffsetY;
      dragStartOffsetX = dragOffsetX;
      container.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      isPointerInside = true;

      if (isDragging) {
        const deltaX = e.clientX - dragStartX;
        const deltaY = e.clientY - dragStartY;
        dragOffsetY = clampAngle(dragStartOffsetY + (deltaX / rect.width) * MAX_ROTATION * 2);
        dragOffsetX = clampAngle(dragStartOffsetX + (deltaY / rect.height) * MAX_ROTATION * 2);
      } else {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        hoverTargetY = clampAngle(nx * MAX_ROTATION);
        hoverTargetX = clampAngle(ny * MAX_ROTATION);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (container.hasPointerCapture(e.pointerId)) {
        container.releasePointerCapture(e.pointerId);
      }
      const rect = container.getBoundingClientRect();
      const insideNow =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!insideNow) {
        isPointerInside = false;
        hoverTargetY = 0;
        hoverTargetX = 0;
        dragOffsetY = 0;
        dragOffsetX = 0;
      }
    };

    const onPointerLeave = () => {
      isPointerInside = false;
      if (!isDragging) {
        hoverTargetY = 0;
        hoverTargetX = 0;
        dragOffsetY = 0;
        dragOffsetX = 0;
      }
    };

    const updateCameraProjection = () => {
      if (!container) return;
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      const aspect = width / height;
      camera.aspect = aspect;
      camera.position.z = aspect < 1 ? 5.6 / Math.max(aspect, 0.74) : 5.25;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    updateCameraProjection();

    const resizeObserver = new ResizeObserver(() => {
      updateCameraProjection();
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      isTabActive = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    container.addEventListener('pointerenter', onPointerEnter, { passive: true });
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointercancel', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    renderer.render(scene, camera);

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || !isTabActive) return;

      const t = clock.getElapsedTime();

      const targetY =
        isPointerInside || isDragging ? clampAngle(dragOffsetY + hoverTargetY) : 0;
      const targetX =
        isPointerInside || isDragging ? clampAngle(dragOffsetX + hoverTargetX) : 0;

      const smoothing = isPointerInside || isDragging ? 0.11 : 0.08;
      currentRotY += (targetY - currentRotY) * smoothing;
      currentRotX += (targetX - currentRotX) * smoothing;

      logoGroup.rotation.y = currentRotY;
      logoGroup.rotation.x = currentRotX;

      if (!prefersReducedMotion) {
        logoGroup.position.y = -0.02 + Math.sin(t * 1.3) * 0.03;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      materialsRef.current = null;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);

      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6">
        <img
          src={theme === 'dark' ? '/brand/logo-vertical-dark.png' : '/brand/logo-vertical-light.png'}
          alt="Logo Gendigital.id"
          className="w-full max-w-65 h-auto object-contain select-none"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Logo 3D Gendigital.id"
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-pan-y select-none"
    />
  );
}
