import { useState, useEffect, useCallback, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRightLeft, Shuffle, Navigation, Zap, Activity, Eye, Clock, Route, ChevronDown, Layers, Box, Map } from "lucide-react";
import { cityNames, runAStar, type AStarResult } from "@/lib/pathfinding";
import Graph2D from "./Graph2D";

// Lazy load 3D
import { lazy } from "react";
const Graph3D = lazy(() => import("./Graph3D"));

export default function PathFinder() {
  const [startCity, setStartCity] = useState("Chennai");
  const [endCity, setEndCity] = useState("Mumbai");
  const [result, setResult] = useState<AStarResult | null>(null);
  const [pathKey, setPathKey] = useState(0);
  const [computing, setComputing] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");

  const handleFind = useCallback(() => {
    if (startCity === endCity) return;
    setComputing(true);
    setResult(null);
    setStepIndex(0);

    setTimeout(() => {
      const res = runAStar(startCity, endCity);
      setResult(res);
      setPathKey((k) => k + 1);
      setComputing(false);
    }, 800);
  }, [startCity, endCity]);

  const handleSwap = () => {
    setStartCity(endCity);
    setEndCity(startCity);
  };

  const handleRandom = () => {
    const a = cityNames[Math.floor(Math.random() * cityNames.length)];
    let b = a;
    while (b === a) b = cityNames[Math.floor(Math.random() * cityNames.length)];
    setStartCity(a);
    setEndCity(b);
  };

  // Step-by-step playback
  useEffect(() => {
    if (!showSteps || !result) return;
    if (stepIndex >= result.steps.length - 1) return;
    const timer = setTimeout(() => setStepIndex((i) => i + 1), 600);
    return () => clearTimeout(timer);
  }, [showSteps, stepIndex, result]);

  const estimatedTime = result ? Math.round(result.distance / 60) : 0;
  const efficiency = result ? Math.round((result.path.length / result.nodesExplored) * 100) : 0;

  return (
    <div className="h-screen flex flex-col lg:flex-row overflow-hidden">
      {/* LEFT PANEL */}
      <aside className="w-full lg:w-[420px] h-full z-10 flex flex-col glass-panel border-r border-border/30">
        {/* Header */}
        <div className="p-6 border-b border-border/30">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl btn-glow flex items-center justify-center">
              <Navigation className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight gradient-text" style={{ fontFamily: "'Orbitron', sans-serif" }}>
                Smart Route Optimizer
              </h1>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.2em]">
                A* Search Algorithm
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-5 flex-1 overflow-y-auto">
          {/* City selectors */}
          <div className="space-y-3">
            <div>
              <label className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                <Map className="w-3 h-3" /> Start City
              </label>
              <div className="relative">
                <select value={startCity} onChange={(e) => setStartCity(e.target.value)}
                  className="w-full p-3 pl-4 pr-10 glass-panel rounded-xl text-sm font-medium text-foreground focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none cursor-pointer">
                  {cityNames.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            {/* Swap button */}
            <div className="flex justify-center">
              <motion.button
                whileHover={{ scale: 1.1, rotate: 180 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleSwap}
                className="w-9 h-9 rounded-full glass-panel flex items-center justify-center text-muted-foreground hover:text-accent transition-colors"
              >
                <ArrowRightLeft className="w-4 h-4" />
              </motion.button>
            </div>

            <div>
              <label className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                <Navigation className="w-3 h-3" /> Destination
              </label>
              <div className="relative">
                <select value={endCity} onChange={(e) => setEndCity(e.target.value)}
                  className="w-full p-3 pl-4 pr-10 glass-panel rounded-xl text-sm font-medium text-foreground focus:ring-2 focus:ring-primary/50 outline-none appearance-none cursor-pointer">
                  {cityNames.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleFind}
              disabled={computing || startCity === endCity}
              className="flex-1 py-3 btn-glow text-primary-foreground font-bold rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
            >
              {computing ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                  <Zap className="w-4 h-4" />
                </motion.div>
              ) : (
                <Zap className="w-4 h-4" />
              )}
              {computing ? "Computing..." : "Find Path"}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRandom}
              className="px-4 py-3 glass-panel rounded-xl text-muted-foreground hover:text-accent transition-colors"
              title="Random Route"
            >
              <Shuffle className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Computing animation */}
          <AnimatePresence>
            {computing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="glass-panel rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8">
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-transparent"
                        style={{ borderTopColor: "hsl(var(--neon-cyan))", borderRightColor: "hsl(var(--neon-purple))" }}
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">Running A* Algorithm</p>
                      <p className="text-[10px] text-muted-foreground">Exploring optimal path...</p>
                    </div>
                  </div>
                  <motion.div
                    className="h-1 rounded-full mt-3 overflow-hidden"
                    style={{ background: "hsl(var(--border))" }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: "linear-gradient(90deg, hsl(var(--neon-cyan)), hsl(var(--neon-purple)))" }}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                    />
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result card */}
          <AnimatePresence>
            {result && !computing && (
              <motion.div
                key={pathKey}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="space-y-4"
              >
                {/* Route */}
                <div className="glass-panel rounded-xl p-4 gradient-border">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-accent mb-3 flex items-center gap-2">
                    <Route className="w-3 h-3" /> Optimal Route
                  </h3>
                  <div className="text-sm font-semibold text-foreground leading-relaxed flex flex-wrap items-center gap-1">
                    {result.path.map((city, i) => (
                      <span key={city} className="flex items-center gap-1">
                        <span className={i === 0 || i === result.path.length - 1 ? "gradient-text font-extrabold" : "text-foreground/80"}>
                          {city}
                        </span>
                        {i < result.path.length - 1 && <span className="text-muted-foreground">→</span>}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Distance", value: `${result.distance} km`, icon: Route, color: "text-accent" },
                    { label: "Est. Time", value: `${Math.floor(estimatedTime / 60)}h ${estimatedTime % 60}m`, icon: Clock, color: "text-primary" },
                    { label: "Nodes Explored", value: result.nodesExplored.toString(), icon: Activity, color: "text-primary" },
                    { label: "Execution", value: `${result.executionTime.toFixed(2)}ms`, icon: Zap, color: "text-accent" },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 * i }}
                      className="glass-panel rounded-xl p-3"
                    >
                      <stat.icon className={`w-3.5 h-3.5 ${stat.color} mb-1`} />
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{stat.label}</p>
                      <p className={`text-lg font-extrabold tabular-nums ${stat.color}`}>{stat.value}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Analytics */}
                <div className="glass-panel rounded-xl p-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                    <Activity className="w-3 h-3" /> Analytics
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">Efficiency Score</span>
                      <span className="text-xs font-bold text-accent">{efficiency}%</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "hsl(var(--border))" }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${efficiency}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full rounded-full"
                        style={{ background: "linear-gradient(90deg, hsl(var(--neon-cyan)), hsl(var(--neon-purple)))" }}
                      />
                    </div>
                  </div>
                </div>

                {/* Show steps toggle */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { setShowSteps(!showSteps); setStepIndex(0); }}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                    showSteps
                      ? "btn-glow text-primary-foreground"
                      : "glass-panel text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  {showSteps ? "Hide Algorithm Steps" : "Show Algorithm Steps"}
                </motion.button>

                {showSteps && result && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel rounded-xl p-3">
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mb-1">
                      Step {Math.min(stepIndex + 1, result.steps.length)} / {result.steps.length}
                    </p>
                    <p className="text-xs text-foreground">
                      Exploring: <span className="text-accent font-bold">{result.steps[Math.min(stepIndex, result.steps.length - 1)].current}</span>
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border/30">
          <p className="text-[9px] text-muted-foreground/60 leading-relaxed text-center">
            Heuristic: Euclidean distance · Cost: road network KM
          </p>
        </div>
      </aside>

      {/* RIGHT PANEL */}
      <main className="flex-1 relative grid-bg" style={{ background: "linear-gradient(180deg, hsla(230, 25%, 7%, 1) 0%, hsla(250, 30%, 10%, 1) 100%)" }}>
        {/* View mode toggle */}
        <div className="absolute top-4 right-4 z-20 flex glass-panel rounded-xl overflow-hidden">
          <button
            onClick={() => setViewMode("2d")}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
              viewMode === "2d" ? "btn-glow text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> 2D
          </button>
          <button
            onClick={() => setViewMode("3d")}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
              viewMode === "3d" ? "btn-glow text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Box className="w-3.5 h-3.5" /> 3D
          </button>
        </div>

        {/* Graph view */}
        <AnimatePresence mode="wait">
          {viewMode === "2d" ? (
            <motion.div
              key="2d"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <Graph2D result={result} pathKey={pathKey} stepIndex={stepIndex} showSteps={showSteps} />
            </motion.div>
          ) : (
            <motion.div
              key="3d"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <Suspense fallback={
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-muted-foreground text-sm font-medium">Loading 3D View...</div>
                </div>
              }>
                <Graph3D result={result} />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Legend */}
        <div className="absolute bottom-4 right-4 glass-panel p-3 rounded-xl text-[10px] font-semibold space-y-2 z-10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "hsl(var(--neon-cyan))", boxShadow: "0 0 6px hsl(var(--neon-cyan))" }} />
            <span className="text-foreground/70">Shortest Path</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "hsl(var(--neon-purple))", boxShadow: "0 0 6px hsl(var(--neon-purple))" }} />
            <span className="text-foreground/70">Explored Nodes</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "hsla(230, 20%, 40%, 0.8)" }} />
            <span className="text-foreground/70">Available Routes</span>
          </div>
        </div>
      </main>
    </div>
  );
}
