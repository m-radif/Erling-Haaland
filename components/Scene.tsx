"use client";

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import { PerspectiveCamera, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { scrollState } from './ScrollState';

// Define the camera parameter targets for all 11 stages
const CAMERA_STAGES = [
  { pos: [0, 0, 5], rot: [0, 0, 0] },          // 1: Hero
  { pos: [0.4, 0.15, 4.5], rot: [0, 0.05, 0] }, // 2: Facts (shift right)
  { pos: [-0.4, -0.1, 4.7], rot: [0, -0.05, 0] }, // 3: Origin (shift left)
  { pos: [0, 0.3, 4.2], rot: [0.03, 0, 0] },   // 4: Childhood (zoom + up)
  { pos: [0.3, -0.2, 4.4], rot: [-0.03, 0.04, 0] }, // 5: Early Career
  { pos: [-0.3, 0.1, 4.3], rot: [0.02, -0.04, 0] }, // 6: Dortmund
  { pos: [0.5, 0, 3.8], rot: [0, 0.06, 0] },   // 7: Manchester City (close-up)
  { pos: [0, -0.4, 4.0], rot: [-0.05, 0, 0] },  // 8: Stats (shift down)
  { pos: [-0.4, 0.25, 4.5], rot: [0.03, -0.05, 0] }, // 9: Funny
  { pos: [0.4, -0.15, 3.9], rot: [-0.02, 0.05, 0] }, // 10: World Cup (shift right + up)
  { pos: [0, 0, 4.8], rot: [0, 0, 0] }         // 11: Closing
];

// Define ambient light intensity and background color targets for all 11 stages
const LIGHTING_STAGES = [
  { intensity: 1.2, color: '#0A0E14' }, // 1: Hero
  { intensity: 1.0, color: '#0A0E14' }, // 2: Facts
  { intensity: 1.0, color: '#0A0E14' }, // 3: Origin
  { intensity: 1.1, color: '#0A0E14' }, // 4: Childhood
  { intensity: 1.2, color: '#0A0E14' }, // 5: Early Career
  { intensity: 1.0, color: '#0A0E14' }, // 6: Dortmund
  { intensity: 1.6, color: '#162A45' }, // 7: Manchester City (sky blue tinted)
  { intensity: 1.2, color: '#181B20' }, // 8: Stats
  { intensity: 1.2, color: '#0A0E14' }, // 9: Funny
  { intensity: 1.7, color: '#252115' }, // 10: World Cup (gold tinted)
  { intensity: 1.3, color: '#0A0E14' }  // 11: Closing
];

// Custom Shader Source Code Constants
const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D tex;
  uniform float opacity;
  uniform float uVelocity;
  uniform float uDisableAberration;
  varying vec2 vUv;

  void main() {
    // Chromatic Aberration offset based on scroll speed
    float offset = uVelocity * 0.002;
    if (uDisableAberration > 0.5) {
      offset = 0.0;
    }

    vec2 uvR = vUv + vec2(offset, 0.0);
    vec2 uvG = vUv;
    vec2 uvB = vUv - vec2(offset, 0.0);

    // Clamp coordinates to prevent border wrapping
    uvR = clamp(uvR, 0.0, 1.0);
    uvB = clamp(uvB, 0.0, 1.0);

    // Sample channels independently for chromatic aberration
    vec4 colR = texture2D(tex, uvR);
    vec4 colG = texture2D(tex, uvG);
    vec4 colB = texture2D(tex, uvB);

    gl_FragColor = vec4(colR.r, colG.g, colB.b, opacity);
  }
`;

function CameraRig() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useFrame((state) => {
    if (!cameraRef.current) return;
    const p = scrollState.progress; // 0.0 - 1.0
    const rawStage = p * 10; // Maps 0-1 to 0-10
    const currentIdx = Math.floor(rawStage);
    const nextIdx = Math.min(10, currentIdx + 1);
    const blend = rawStage - currentIdx;

    const currentCam = CAMERA_STAGES[currentIdx];
    const nextCam = CAMERA_STAGES[nextIdx];

    // Lerp camera position coordinates
    const targetX = THREE.MathUtils.lerp(currentCam.pos[0], nextCam.pos[0], blend);
    const targetY = THREE.MathUtils.lerp(currentCam.pos[1], nextCam.pos[1], blend);
    const targetZ = THREE.MathUtils.lerp(currentCam.pos[2], nextCam.pos[2], blend);

    // Lerp camera rotation coordinates
    const targetRotX = THREE.MathUtils.lerp(currentCam.rot[0], nextCam.rot[0], blend);
    const targetRotY = THREE.MathUtils.lerp(currentCam.rot[1], nextCam.rot[1], blend);
    const targetRotZ = THREE.MathUtils.lerp(currentCam.rot[2], nextCam.rot[2], blend);

    // Subtle camera idle drift
    const t = state.clock.getElapsedTime();
    const driftX = Math.sin(t * 0.4) * 0.08;
    const driftY = Math.cos(t * 0.3) * 0.08;

    // Apply fluid lerps to camera
    cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, targetX + driftX, 0.035);
    cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, targetY + driftY, 0.035);
    cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, targetZ, 0.035);

    cameraRef.current.rotation.x = THREE.MathUtils.lerp(cameraRef.current.rotation.x, targetRotX, 0.035);
    cameraRef.current.rotation.y = THREE.MathUtils.lerp(cameraRef.current.rotation.y, targetRotY, 0.035);
    cameraRef.current.rotation.z = THREE.MathUtils.lerp(cameraRef.current.rotation.z, targetRotZ, 0.035);
  });

  return <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 0, 5]} fov={50} />;
}

function ImagePlane({ isMobile }: { isMobile: boolean }) {
  const meshRef1 = useRef<THREE.Mesh>(null);
  const meshRef2 = useRef<THREE.Mesh>(null);
  const matRef1 = useRef<THREE.ShaderMaterial>(null);
  const matRef2 = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();

  // Load all 11 narrative images
  const textures = useTexture(
    Array.from({ length: 11 }, (_, i) => `/image/${i + 1}.jpg`)
  );

  useFrame(() => {
    if (!meshRef1.current || !meshRef2.current || !matRef1.current || !matRef2.current) return;
    
    const p = scrollState.progress;
    const totalStages = 11;
    const rawStage = p * totalStages;
    const stage = Math.min(totalStages - 1, Math.floor(rawStage));
    const t = rawStage - stage; // progress [0.0 - 1.0] inside current stage

    // Transition blend logic (trigger crossfade in the last 30% of the stage scroll)
    let blend = 0.0;
    if (t > 0.70) {
      blend = (t - 0.70) / 0.30;
    }

    const currentTexture = textures[stage];
    const nextTexture = textures[Math.min(totalStages - 1, stage + 1)];

    // Define positions, rotations and opacities for the 3D Sliding Gallery Wall
    let x1 = 0, z1 = 0, ry1 = 0, opacity1 = 1.0;
    let x2 = viewport.width * 1.2, z2 = -1.5, ry2 = -0.6, opacity2 = 0.0;

    if (blend > 0.0) {
      // Plane 1 slides left, recedes, and tilts Y-wise
      x1 = -blend * viewport.width * 1.2;
      z1 = -blend * 1.5;
      ry1 = blend * 0.6;
      opacity1 = 1.0 - blend;

      // Plane 2 slides in from right, moves forward, and straightens
      x2 = (1.0 - blend) * viewport.width * 1.2;
      z2 = -(1.0 - blend) * 1.5;
      ry2 = -(1.0 - blend) * 0.6;
      opacity2 = blend;
    }

    // Apply translations, rotations and scales to Plane 1
    meshRef1.current.position.set(x1, 0, z1);
    meshRef1.current.rotation.set(0, ry1, 0);
    meshRef1.current.scale.set(scaleX, scaleY, 1);
    matRef1.current.uniforms.tex.value = currentTexture;
    matRef1.current.uniforms.opacity.value = opacity1;
    matRef1.current.uniforms.uVelocity.value = scrollState.velocity;
    matRef1.current.uniforms.uDisableAberration.value = isMobile ? 1.0 : 0.0;

    // Apply translations, rotations and scales to Plane 2
    meshRef2.current.position.set(x2, 0, z2);
    meshRef2.current.rotation.set(0, ry2, 0);
    meshRef2.current.scale.set(scaleX, scaleY, 1);
    matRef2.current.uniforms.tex.value = nextTexture;
    matRef2.current.uniforms.opacity.value = opacity2;
    matRef2.current.uniforms.uVelocity.value = scrollState.velocity;
    matRef2.current.uniforms.uDisableAberration.value = isMobile ? 1.0 : 0.0;
  });

  // Calculate cover scale factor with a 1.35x zoom safety margin
  const firstTex = textures[0];
  const imgWidth = (firstTex?.image as HTMLImageElement)?.width || 16;
  const imgHeight = (firstTex?.image as HTMLImageElement)?.height || 9;
  const imageAspect = imgWidth / imgHeight;
  const viewportAspect = viewport.width / viewport.height;

  let scaleX = viewport.width * 1.35;
  let scaleY = viewport.height * 1.35;

  if (viewportAspect > imageAspect) {
    scaleY = (viewport.width / imageAspect) * 1.35;
  } else {
    scaleX = (viewport.height * imageAspect) * 1.35;
  }

  return (
    <group>
      {/* Plane 2 (Incoming stage - slides in from right) */}
      <mesh ref={meshRef2} position={[viewport.width * 1.2, 0, -1.5]} rotation={[0, -0.6, 0]}>
        <planeGeometry />
        <shaderMaterial
          ref={matRef2}
          args={[{
            uniforms: {
              tex: { value: null },
              opacity: { value: 0.0 },
              uVelocity: { value: 0.0 },
              uDisableAberration: { value: 0.0 }
            },
            vertexShader: VERTEX_SHADER,
            fragmentShader: FRAGMENT_SHADER
          }]}
          transparent
        />
      </mesh>

      {/* Plane 1 (Current active stage) */}
      <mesh ref={meshRef1} position={[0, 0, 0]} rotation={[0, 0, 0]}>
        <planeGeometry />
        <shaderMaterial
          ref={matRef1}
          args={[{
            uniforms: {
              tex: { value: null },
              opacity: { value: 1.0 },
              uVelocity: { value: 0.0 },
              uDisableAberration: { value: 0.0 }
            },
            vertexShader: VERTEX_SHADER,
            fragmentShader: FRAGMENT_SHADER
          }]}
          transparent
        />
      </mesh>
    </group>
  );
}

function SceneContent({ isMobile }: { isMobile: boolean }) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const { scene } = useThree();

  useFrame(() => {
    const p = scrollState.progress;
    const rawStage = p * 10;
    const currentIdx = Math.floor(rawStage);
    const nextIdx = Math.min(10, currentIdx + 1);
    const blend = rawStage - currentIdx;

    const currentLight = LIGHTING_STAGES[currentIdx];
    const nextLight = LIGHTING_STAGES[nextIdx];

    // Lerp intensity
    const targetIntensity = THREE.MathUtils.lerp(currentLight.intensity, nextLight.intensity, blend);
    if (ambientRef.current) {
      ambientRef.current.intensity = targetIntensity;
    }

    // Lerp background and fog colors
    const c1 = new THREE.Color(currentLight.color);
    const c2 = new THREE.Color(nextLight.color);
    const targetColor = c1.clone().lerp(c2, blend);

    scene.background = targetColor;
    if (scene.fog) {
      scene.fog.color.copy(targetColor);
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={1.2} />
      <directionalLight position={[5, 5, 5]} intensity={0.5} />
      <CameraRig />
      <ImagePlane isMobile={isMobile} />
    </>
  );
}

export default function Scene({ isMobile }: { isMobile: boolean }) {
  return (
    <div className="absolute inset-0 -z-10 h-full w-full bg-brand-bg">
      <Canvas
        gl={{ antialias: true, alpha: false }}
        dpr={[1, isMobile ? 1.5 : 2]}
      >
        <color attach="background" args={['#0A0E14']} />
        <fog attach="fog" args={['#0A0E14', 4, 8]} />
        
        <Suspense fallback={null}>
          <SceneContent isMobile={isMobile} />
        </Suspense>
      </Canvas>
    </div>
  );
}
