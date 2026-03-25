import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, Line } from "@react-three/drei";
import * as THREE from "three";
import { cities, cityNames, edges, type AStarResult } from "@/lib/pathfinding";

function CityNode({ name, position, isOnPath, isExplored }: {
  name: string;
  position: [number, number, number];
  isOnPath: boolean;
  isExplored: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  const color = isOnPath
    ? new THREE.Color("hsl(190, 100%, 50%)")
    : isExplored
      ? new THREE.Color("hsl(260, 100%, 65%)")
      : new THREE.Color("hsl(230, 20%, 40%)");

  useFrame(({ clock }) => {
    if (meshRef.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 2) * 0.05;
      meshRef.current.scale.setScalar(isOnPath ? s * 1.3 : isExplored ? s * 1.1 : 1);
    }
    if (glowRef.current) {
      const o = 0.15 + Math.sin(clock.elapsedTime * 3) * 0.1;
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity = isOnPath ? o + 0.15 : o;
    }
  });

  return (
    <group position={position}>
      {/* Glow sphere */}
      {(isOnPath || isExplored) && (
        <mesh ref={glowRef}>
          <sphereGeometry args={[0.8, 16, 16]} />
          <meshBasicMaterial color={color} transparent opacity={0.15} />
        </mesh>
      )}
      {/* Main sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isOnPath ? 0.8 : isExplored ? 0.4 : 0.1}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>
      {/* Label */}
      <Text
        position={[0, 0.5, 0]}
        fontSize={0.25}
        color={isOnPath ? "hsl(190, 100%, 70%)" : isExplored ? "hsl(260, 80%, 75%)" : "hsl(220, 15%, 65%)"}
        anchorX="center"
        anchorY="bottom"
        font="/fonts/Inter-Bold.woff"
      >
        {name}
      </Text>
    </group>
  );
}

function EdgeLine({ from, to, isOnPath }: {
  from: [number, number, number];
  to: [number, number, number];
  isOnPath: boolean;
}) {
  return (
    <Line
      points={[from, to]}
      color={isOnPath ? "hsl(260, 100%, 65%)" : "hsl(230, 20%, 25%)"}
      lineWidth={isOnPath ? 3 : 1}
      transparent
      opacity={isOnPath ? 0.9 : 0.3}
    />
  );
}

function Scene({ result }: { result: AStarResult | null }) {
  const positions = useMemo(() => {
    const pos: Record<string, [number, number, number]> = {};
    // Map 2D coords to 3D space
    const centerX = 425, centerY = 275;
    cityNames.forEach((name) => {
      const c = cities[name];
      pos[name] = [
        (c.x - centerX) / 60,
        -(c.y - centerY) / 60 + Math.random() * 0.5,
        Math.random() * 2 - 1,
      ];
    });
    return pos;
  }, []);

  const activePath = result?.path || [];
  const exploredNodes = result?.explored || [];

  const isEdgeOnPath = (from: string, to: string) => {
    for (let i = 0; i < activePath.length - 1; i++) {
      if ((activePath[i] === from && activePath[i + 1] === to) ||
          (activePath[i] === to && activePath[i + 1] === from)) return true;
    }
    return false;
  };

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="hsl(260, 100%, 80%)" />
      <pointLight position={[-10, -5, -10]} intensity={0.4} color="hsl(190, 100%, 70%)" />

      {edges.map((e) => (
        <EdgeLine
          key={`${e.from}-${e.to}`}
          from={positions[e.from]}
          to={positions[e.to]}
          isOnPath={isEdgeOnPath(e.from, e.to)}
        />
      ))}

      {cityNames.map((name) => (
        <CityNode
          key={name}
          name={name}
          position={positions[name]}
          isOnPath={activePath.includes(name)}
          isExplored={exploredNodes.includes(name)}
        />
      ))}

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
        minDistance={3}
        maxDistance={20}
      />
    </>
  );
}

export default function Graph3D({ result }: { result: AStarResult | null }) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        style={{ background: "transparent" }}
      >
        <Scene result={result} />
      </Canvas>
    </div>
  );
}
