import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useRef, useMemo } from "react";
import * as THREE from "three";

interface RoboProps {
  speaking: boolean;
  listening: boolean;
  /** 0..1 live mouth open amplitude from TTS boundary events */
  mouthOpen?: number;
}

/**
 * AgriRobo — a traditional Indian farmer ("Kisan Robo"). White Gandhi cap,
 * tilak on the forehead, thick handlebar moustache, plain white shirt and
 * a white pancha (dhoti). The jaw + lips animate live from `mouthOpen`
 * so the character visibly reads every AI response aloud.
 */
function FarmerRobotMesh({ speaking, listening, mouthOpen = 0 }: RoboProps) {
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const jawRef = useRef<THREE.Group>(null);
  const upperLipRef = useRef<THREE.Mesh>(null);
  const lowerLipRef = useRef<THREE.Mesh>(null);
  const mouthCavityRef = useRef<THREE.Mesh>(null);
  const tongueRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const tilakRef = useRef<THREE.Mesh>(null);
  const blinkTimer = useRef(0);
  const filler = useRef(0);

  const colors = useMemo(
    () => ({
      skin: "#c98a5b",
      skinShade: "#8a4f2c",
      kurta: "#f7f1e3",
      kurtaShade: "#cdbf9d",
      shirt: "#fbf7ee",
      shirtShade: "#e3dac4",
      pancha: "#f3ecd9",
      panchaBorder: "#c9a84c",
      cap: "#fbf7ee",
      gold: "#c9a84c",
      tilak: "#b8421a",
      leaf: "#34c77a",
      moustache: "#231408",
      hair: "#1a0e06",
    }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (headRef.current) {
      headRef.current.position.y = Math.sin(t * 1.2) * 0.04;
      headRef.current.rotation.y = Math.sin(t * 0.5) * 0.15;
      headRef.current.rotation.x = speaking
        ? Math.sin(t * 6) * 0.05
        : THREE.MathUtils.lerp(headRef.current.rotation.x, 0, 0.08);
    }

    if (leftArmRef.current) {
      const target = speaking ? Math.PI / 6 + Math.sin(t * 5) * 0.3 : Math.PI / 8;
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, target, 0.1);
    }
    if (rightArmRef.current) {
      const target = speaking ? -Math.PI / 6 + Math.sin(t * 5 + 1) * 0.3 : -Math.PI / 8;
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, target, 0.1);
    }

    blinkTimer.current += delta;
    const blink = blinkTimer.current % 4.2 < 0.12 ? 0.1 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = blink;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = blink;

    // ===== LIP SYNC =====
    let open = 0;
    if (speaking) {
      filler.current += delta * 18;
      const wobble =
        Math.abs(Math.sin(filler.current)) * 0.45 +
        Math.abs(Math.sin(filler.current * 1.7)) * 0.25;
      open = THREE.MathUtils.clamp(mouthOpen * 1.1 + wobble * (0.35 + mouthOpen * 0.4), 0, 1);
    }

    if (jawRef.current) {
      jawRef.current.rotation.x = THREE.MathUtils.lerp(jawRef.current.rotation.x, speaking ? -open * 0.18 : 0, 0.45);
      jawRef.current.position.y = THREE.MathUtils.lerp(jawRef.current.position.y, speaking ? -open * 0.06 : 0, 0.4);
    }

    if (upperLipRef.current && lowerLipRef.current && mouthCavityRef.current && tongueRef.current) {
      upperLipRef.current.position.y = THREE.MathUtils.lerp(upperLipRef.current.position.y, -0.16 + open * 0.04, 0.45);
      lowerLipRef.current.position.y = THREE.MathUtils.lerp(lowerLipRef.current.position.y, -0.22 - open * 0.14, 0.45);
      const width = 0.58 + Math.sin(filler.current * 0.7) * 0.05 * (speaking ? 1 : 0);
      upperLipRef.current.scale.x = THREE.MathUtils.lerp(upperLipRef.current.scale.x, width, 0.3);
      lowerLipRef.current.scale.x = THREE.MathUtils.lerp(lowerLipRef.current.scale.x, width, 0.3);
      mouthCavityRef.current.scale.y = THREE.MathUtils.lerp(mouthCavityRef.current.scale.y, 0.15 + open * 1.4, 0.45);
      mouthCavityRef.current.scale.x = THREE.MathUtils.lerp(mouthCavityRef.current.scale.x, width * 0.95, 0.3);
      tongueRef.current.scale.y = THREE.MathUtils.lerp(tongueRef.current.scale.y, 0.4 + open * 0.6, 0.4);
      const tMat = tongueRef.current.material as THREE.MeshStandardMaterial;
      tMat.opacity = 0.4 + open * 0.5;
    }

    if (tilakRef.current) {
      const mat = tilakRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = speaking ? 0.8 + open * 1.2 : listening ? 1.2 : 0.3;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.4;
      const mat = ringRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = speaking ? 0.55 + open * 0.25 : listening ? 0.45 : 0.18;
    }
  });

  const eyeColor = listening ? "#ef4444" : speaking ? "#1f7a4d" : "#1a0e06";

  return (
    <Float speed={1.3} rotationIntensity={0.16} floatIntensity={0.3}>
      <group position={[0, -0.4, 0]}>
        {/* Glow ring */}
        <mesh ref={ringRef} position={[0, 0.5, -0.7]}>
          <torusGeometry args={[1.35, 0.04, 16, 64]} />
          <meshStandardMaterial color={colors.gold} emissive={colors.gold} emissiveIntensity={2} transparent opacity={0.3} />
        </mesh>

        {/* Kurta body */}
        <mesh position={[0, -0.5, 0]} castShadow>
          <capsuleGeometry args={[0.62, 0.6, 8, 16]} />
          <meshStandardMaterial color={colors.kurta} roughness={0.85} metalness={0.02} />
        </mesh>
        {/* Plain white shirt over kurta */}
        <mesh position={[0, -0.45, 0.02]}>
          <capsuleGeometry args={[0.64, 0.5, 8, 16]} />
          <meshStandardMaterial color={colors.shirt} roughness={0.8} metalness={0.03} />
        </mesh>
        {/* Pancha (dhoti) — lower garment */}
        <mesh position={[0, -1.15, 0]}>
          <cylinderGeometry args={[0.6, 0.72, 0.75, 24]} />
          <meshStandardMaterial color={colors.pancha} roughness={0.9} metalness={0.02} />
        </mesh>
        {/* Pancha gold border */}
        <mesh position={[0, -1.5, 0]}>
          <torusGeometry args={[0.71, 0.035, 12, 32]} />
          <meshStandardMaterial color={colors.panchaBorder} metalness={0.7} roughness={0.3} emissive={colors.panchaBorder} emissiveIntensity={0.25} />
        </mesh>
        {/* Pancha front pleat */}
        <mesh position={[0, -1.15, 0.6]}>
          <boxGeometry args={[0.1, 0.7, 0.06]} />
          <meshStandardMaterial color={colors.shirtShade} roughness={0.9} />
        </mesh>
        {/* Placket */}
        <mesh position={[0, -0.45, 0.65]}>
          <boxGeometry args={[0.04, 0.55, 0.02]} />
          <meshStandardMaterial color={colors.kurtaShade} roughness={0.9} />
        </mesh>
        {/* Gold buttons */}
        {[0.18, 0.02, -0.14, -0.3].map((y, i) => (
          <mesh key={i} position={[0, y, 0.68]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color={colors.gold} metalness={0.85} roughness={0.25} emissive={colors.gold} emissiveIntensity={0.35} />
          </mesh>
        ))}
        {/* Collar */}
        <mesh position={[0, -0.05, 0]}>
          <torusGeometry args={[0.42, 0.045, 12, 32]} />
          <meshStandardMaterial color={colors.shirtShade} roughness={0.8} metalness={0.05} />
        </mesh>

        {/* Sleeves */}
        <mesh ref={leftArmRef} position={[-0.74, -0.3, 0]} rotation={[0, 0, Math.PI / 8]}>
          <capsuleGeometry args={[0.12, 0.55, 8, 16]} />
          <meshStandardMaterial color={colors.kurta} roughness={0.85} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.74, -0.3, 0]} rotation={[0, 0, -Math.PI / 8]}>
          <capsuleGeometry args={[0.12, 0.55, 8, 16]} />
          <meshStandardMaterial color={colors.kurta} roughness={0.85} />
        </mesh>

        {/* Head */}
        <group ref={headRef} position={[0, 0.55, 0]}>
          {/* Face */}
          <mesh castShadow>
            <sphereGeometry args={[0.52, 32, 32]} />
            <meshStandardMaterial color={colors.skin} roughness={0.7} metalness={0.04} />
          </mesh>

          {/* White Gandhi cap — band around the head */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.54, 0.55, 0.16, 32]} />
            <meshStandardMaterial color={colors.cap} roughness={0.85} metalness={0.02} />
          </mesh>
          {/* Gandhi cap pointed top (front-to-back folded ridge) */}
          <mesh position={[0, 0.52, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.16, 0.95, 0.5]} />
            <meshStandardMaterial color={colors.cap} roughness={0.85} metalness={0.02} />
          </mesh>
          {/* Side sideburns */}
          <mesh position={[-0.46, 0.05, 0.15]}>
            <boxGeometry args={[0.08, 0.25, 0.18]} />
            <meshStandardMaterial color={colors.hair} roughness={0.95} />
          </mesh>
          <mesh position={[0.46, 0.05, 0.15]}>
            <boxGeometry args={[0.08, 0.25, 0.18]} />
            <meshStandardMaterial color={colors.hair} roughness={0.95} />
          </mesh>

          {/* Eye whites */}
          <mesh position={[-0.18, 0.08, 0.46]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial color="#fdf6ec" roughness={0.4} />
          </mesh>
          <mesh position={[0.18, 0.08, 0.46]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial color="#fdf6ec" roughness={0.4} />
          </mesh>
          {/* Pupils */}
          <mesh ref={leftEyeRef} position={[-0.18, 0.08, 0.5]}>
            <sphereGeometry args={[0.038, 16, 16]} />
            <meshStandardMaterial color={eyeColor} emissive={eyeColor} emissiveIntensity={listening || speaking ? 1.6 : 0.8} />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.18, 0.08, 0.5]}>
            <sphereGeometry args={[0.038, 16, 16]} />
            <meshStandardMaterial color={eyeColor} emissive={eyeColor} emissiveIntensity={listening || speaking ? 1.6 : 0.8} />
          </mesh>

          {/* Eyebrows */}
          <mesh position={[-0.18, 0.2, 0.46]} rotation={[0, 0, -0.15]}>
            <boxGeometry args={[0.16, 0.035, 0.04]} />
            <meshStandardMaterial color={colors.moustache} roughness={0.9} />
          </mesh>
          <mesh position={[0.18, 0.2, 0.46]} rotation={[0, 0, 0.15]}>
            <boxGeometry args={[0.16, 0.035, 0.04]} />
            <meshStandardMaterial color={colors.moustache} roughness={0.9} />
          </mesh>

          {/* Tilak */}
          <mesh ref={tilakRef} position={[0, 0.3, 0.49]}>
            <boxGeometry args={[0.04, 0.12, 0.015]} />
            <meshStandardMaterial color={colors.tilak} emissive={colors.tilak} emissiveIntensity={0.4} />
          </mesh>

          {/* Nose */}
          <mesh position={[0, -0.04, 0.5]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshStandardMaterial color={colors.skinShade} />
          </mesh>

          {/* Handlebar moustache */}
          <mesh position={[-0.1, -0.13, 0.46]} rotation={[0, 0, 0.35]}>
            <capsuleGeometry args={[0.04, 0.18, 6, 12]} />
            <meshStandardMaterial color={colors.moustache} roughness={0.95} />
          </mesh>
          <mesh position={[0.1, -0.13, 0.46]} rotation={[0, 0, -0.35]}>
            <capsuleGeometry args={[0.04, 0.18, 6, 12]} />
            <meshStandardMaterial color={colors.moustache} roughness={0.95} />
          </mesh>

          {/* Jaw group */}
          <group ref={jawRef} position={[0, -0.12, 0]}>
            <mesh position={[0, -0.22, 0.3]}>
              <sphereGeometry args={[0.28, 24, 24]} />
              <meshStandardMaterial color={colors.skin} roughness={0.7} />
            </mesh>
            {/* Short beard */}
            <mesh position={[0, -0.3, 0.38]}>
              <boxGeometry args={[0.42, 0.14, 0.1]} />
              <meshStandardMaterial color={colors.moustache} roughness={0.95} />
            </mesh>
            <mesh ref={mouthCavityRef} position={[0, -0.1, 0.46]}>
              <boxGeometry args={[0.28, 0.14, 0.04]} />
              <meshStandardMaterial color="#1a0707" />
            </mesh>
            <mesh ref={tongueRef} position={[0, -0.16, 0.47]}>
              <boxGeometry args={[0.18, 0.05, 0.02]} />
              <meshStandardMaterial color="#c14a55" transparent opacity={0.4} />
            </mesh>
            <mesh ref={upperLipRef} position={[0, -0.04, 0.49]}>
              <boxGeometry args={[0.3, 0.035, 0.04]} />
              <meshStandardMaterial color="#a44535" roughness={0.5} />
            </mesh>
            <mesh ref={lowerLipRef} position={[0, -0.1, 0.49]}>
              <boxGeometry args={[0.3, 0.05, 0.045]} />
              <meshStandardMaterial color="#b85847" roughness={0.5} />
            </mesh>
          </group>

          {/* Ears */}
          <mesh position={[-0.52, 0, 0]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color={colors.skin} roughness={0.7} />
          </mesh>
          <mesh position={[0.52, 0, 0]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color={colors.skin} roughness={0.7} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

const RoboAvatar = ({ speaking, listening, mouthOpen = 0 }: RoboProps) => {
  return (
    <Canvas
      camera={{ position: [0, 0.4, 3.3], fov: 40 }}
      dpr={[1, 2]}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} castShadow />
      <directionalLight position={[-3, 2, -2]} intensity={0.5} color="#fde68a" />
      <pointLight position={[0, 1, 2]} intensity={0.8} color="#ffe2b5" />
      <FarmerRobotMesh speaking={speaking} listening={listening} mouthOpen={mouthOpen} />
    </Canvas>
  );
};

export default RoboAvatar;
