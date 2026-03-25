import { useState, useCallback, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { cities, cityNames, edges, type AStarResult } from "@/lib/pathfinding";

interface Graph2DProps {
  result: AStarResult | null;
  pathKey: number;
  stepIndex: number;
  showSteps: boolean;
}

export default function Graph2D({ result, pathKey, stepIndex, showSteps }: Graph2DProps) {
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const svgRef = useRef<SVGSVGElement>(null);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });

  const currentStep = showSteps && result ? result.steps[Math.min(stepIndex, result.steps.length - 1)] : null;
  const exploredNodes = showSteps && currentStep ? currentStep.explored : result?.explored || [];
  const activePath = showSteps ? [] : result?.path || [];

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setTransform(prev => ({
      ...prev,
      scale: Math.max(0.5, Math.min(3, prev.scale * delta)),
    }));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    lastMouse.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastMouse.current.x;
    const dy = e.clientY - lastMouse.current.y;
    lastMouse.current = { x: e.clientX, y: e.clientY };
    setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
  }, []);

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const isOnPath = (city: string) => activePath.includes(city);
  const isExplored = (city: string) => exploredNodes.includes(city);
  const isCurrent = (city: string) => currentStep?.current === city;

  const isEdgeOnPath = (from: string, to: string) => {
    for (let i = 0; i < activePath.length - 1; i++) {
      if ((activePath[i] === from && activePath[i + 1] === to) ||
          (activePath[i] === to && activePath[i + 1] === from)) return true;
    }
    return false;
  };

  return (
    <div className="w-full h-full relative overflow-hidden cursor-grab active:cursor-grabbing"
      onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
      <svg ref={svgRef} className="w-full h-full" viewBox="0 0 850 550"
        onWheel={handleWheel}
        style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`, transformOrigin: 'center' }}>
        
        <defs>
          <filter id="glow-blue">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-purple">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-node">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(190, 100%, 50%)" />
            <stop offset="50%" stopColor="hsl(260, 100%, 65%)" />
            <stop offset="100%" stopColor="hsl(330, 100%, 65%)" />
          </linearGradient>
          <radialGradient id="node-glow-explored">
            <stop offset="0%" stopColor="hsl(260, 100%, 65%)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="hsl(260, 100%, 65%)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="node-glow-path">
            <stop offset="0%" stopColor="hsl(190, 100%, 50%)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="hsl(190, 100%, 50%)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Edges */}
        {edges.map((e) => {
          const onPath = isEdgeOnPath(e.from, e.to);
          return (
            <g key={`${e.from}-${e.to}`}>
              <line
                x1={cities[e.from].x} y1={cities[e.from].y}
                x2={cities[e.to].x} y2={cities[e.to].y}
                stroke={onPath ? "url(#path-gradient)" : "hsla(230, 20%, 30%, 0.4)"}
                strokeWidth={onPath ? 4 : 1.5}
                strokeLinecap="round"
                filter={onPath ? "url(#glow-purple)" : undefined}
                className={onPath ? "path-line-animated" : ""}
              />
              {/* Edge distance label */}
              <text
                x={(cities[e.from].x + cities[e.to].x) / 2}
                y={(cities[e.from].y + cities[e.to].y) / 2 - 8}
                fill="hsla(220, 15%, 55%, 0.6)"
                fontSize="9"
                textAnchor="middle"
                fontFamily="Inter"
              >
                {e.distance}km
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {cityNames.map((name) => {
          const onPath = isOnPath(name);
          const explored = isExplored(name);
          const current = isCurrent(name);
          const hovered = hoveredCity === name;

          let nodeColor = "hsla(230, 20%, 30%, 0.8)";
          let ringColor = "hsla(230, 20%, 40%, 0.6)";
          let radius = 8;

          if (current) {
            nodeColor = "hsl(150, 100%, 50%)";
            ringColor = "hsl(150, 100%, 50%)";
            radius = 12;
          } else if (onPath) {
            nodeColor = "hsl(190, 100%, 50%)";
            ringColor = "hsl(190, 100%, 50%)";
            radius = 10;
          } else if (explored) {
            nodeColor = "hsl(260, 100%, 65%)";
            ringColor = "hsl(260, 100%, 65%)";
            radius = 9;
          }

          return (
            <g key={name}
              onMouseEnter={() => setHoveredCity(name)}
              onMouseLeave={() => setHoveredCity(null)}
              style={{ cursor: "pointer" }}
            >
              {/* Glow circle */}
              {(onPath || explored || current) && (
                <circle
                  cx={cities[name].x} cy={cities[name].y} r={radius * 3}
                  fill={onPath || current ? "url(#node-glow-path)" : "url(#node-glow-explored)"}
                  className={current ? "" : "glow-pulse"}
                />
              )}
              {/* Main node */}
              <circle
                cx={cities[name].x} cy={cities[name].y} r={hovered ? radius + 3 : radius}
                fill={nodeColor}
                stroke={ringColor}
                strokeWidth="2"
                filter={(onPath || explored || current) ? "url(#glow-node)" : undefined}
                className={(!onPath && !explored && !current) ? "node-pulse" : ""}
                style={{ transition: "r 0.2s ease" }}
              />
              {/* City name */}
              <text
                x={cities[name].x}
                y={cities[name].y - radius - 8}
                fill={onPath || current ? "hsl(190, 100%, 70%)" : explored ? "hsl(260, 80%, 75%)" : "hsl(220, 15%, 65%)"}
                fontSize="11"
                fontWeight="600"
                textAnchor="middle"
                fontFamily="Inter"
              >
                {name}
              </text>

              {/* Tooltip */}
              {hovered && result && (
                <g>
                  <rect
                    x={cities[name].x + 15} y={cities[name].y - 50}
                    width="140" height="65" rx="8"
                    fill="hsla(230, 25%, 12%, 0.95)"
                    stroke="hsla(260, 100%, 65%, 0.3)"
                    strokeWidth="1"
                  />
                  <text x={cities[name].x + 25} y={cities[name].y - 32} fill="hsl(190, 100%, 70%)" fontSize="10" fontWeight="700" fontFamily="Inter">{name}</text>
                  <text x={cities[name].x + 25} y={cities[name].y - 17} fill="hsl(220, 15%, 65%)" fontSize="9" fontFamily="Inter">
                    g(n): {result.gScores[name] === Infinity ? "∞" : Math.round(result.gScores[name])}
                  </text>
                  <text x={cities[name].x + 25} y={cities[name].y - 4} fill="hsl(220, 15%, 65%)" fontSize="9" fontFamily="Inter">
                    h(n): {Math.round(result.hScores[name])} | f(n): {result.fScores[name] === Infinity ? "∞" : Math.round(result.fScores[name])}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Zoom controls */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-1">
        <button onClick={() => setTransform(p => ({ ...p, scale: Math.min(3, p.scale * 1.2) }))}
          className="glass-panel w-8 h-8 flex items-center justify-center text-foreground/70 hover:text-foreground rounded-lg text-lg font-bold transition-colors">+</button>
        <button onClick={() => setTransform(p => ({ ...p, scale: Math.max(0.5, p.scale * 0.8) }))}
          className="glass-panel w-8 h-8 flex items-center justify-center text-foreground/70 hover:text-foreground rounded-lg text-lg font-bold transition-colors">−</button>
        <button onClick={() => setTransform({ x: 0, y: 0, scale: 1 })}
          className="glass-panel w-8 h-8 flex items-center justify-center text-foreground/70 hover:text-foreground rounded-lg text-[10px] font-bold transition-colors">⟲</button>
      </div>
    </div>
  );
}
