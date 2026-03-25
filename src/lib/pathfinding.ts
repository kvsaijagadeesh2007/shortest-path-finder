export interface CityData {
  x: number;
  y: number;
  neighbors: Record<string, number>;
}

export const cities: Record<string, CityData> = {
  Chennai:    { x: 600, y: 450, neighbors: { Bangalore: 350, Hyderabad: 630 } },
  Bangalore:  { x: 450, y: 480, neighbors: { Chennai: 350, Hyderabad: 570, Mumbai: 980, Goa: 560 } },
  Hyderabad:  { x: 500, y: 300, neighbors: { Chennai: 630, Bangalore: 570, Pune: 560, Nagpur: 500 } },
  Pune:       { x: 250, y: 250, neighbors: { Hyderabad: 560, Mumbai: 150, Goa: 450 } },
  Mumbai:     { x: 150, y: 200, neighbors: { Pune: 150, Bangalore: 980, Delhi: 1400 } },
  Goa:        { x: 300, y: 420, neighbors: { Bangalore: 560, Pune: 450 } },
  Nagpur:     { x: 480, y: 180, neighbors: { Hyderabad: 500, Delhi: 1090 } },
  Delhi:      { x: 350, y: 50,  neighbors: { Mumbai: 1400, Nagpur: 1090, Kolkata: 1500 } },
  Kolkata:    { x: 700, y: 150, neighbors: { Delhi: 1500, Chennai: 1660 } },
};

export const cityNames = Object.keys(cities);

export interface AStarResult {
  path: string[];
  distance: number;
  explored: string[];
  nodesExplored: number;
  executionTime: number;
  gScores: Record<string, number>;
  hScores: Record<string, number>;
  fScores: Record<string, number>;
  steps: AStarStep[];
}

export interface AStarStep {
  current: string;
  openSet: string[];
  explored: string[];
  gScores: Record<string, number>;
  fScores: Record<string, number>;
}

function heuristic(a: string, b: string): number {
  const dx = cities[a].x - cities[b].x;
  const dy = cities[a].y - cities[b].y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function runAStar(start: string, goal: string): AStarResult | null {
  const startTime = performance.now();

  let openSet = [start];
  const cameFrom: Record<string, string> = {};
  const gScore: Record<string, number> = {};
  const fScore: Record<string, number> = {};
  const explored: string[] = [];
  const steps: AStarStep[] = [];

  cityNames.forEach((c) => {
    gScore[c] = Infinity;
    fScore[c] = Infinity;
  });
  gScore[start] = 0;
  fScore[start] = heuristic(start, goal);

  while (openSet.length > 0) {
    const current = openSet.reduce((a, b) => (fScore[a] < fScore[b] ? a : b));

    if (!explored.includes(current)) explored.push(current);

    steps.push({
      current,
      openSet: [...openSet],
      explored: [...explored],
      gScores: { ...gScore },
      fScores: { ...fScore },
    });

    if (current === goal) {
      const path = [current];
      let node = current;
      while (cameFrom[node]) {
        node = cameFrom[node];
        path.unshift(node);
      }
      let dist = 0;
      for (let i = 0; i < path.length - 1; i++) {
        dist += cities[path[i]].neighbors[path[i + 1]];
      }

      const hScores: Record<string, number> = {};
      cityNames.forEach((c) => {
        hScores[c] = heuristic(c, goal);
      });

      return {
        path,
        distance: dist,
        explored,
        nodesExplored: explored.length,
        executionTime: performance.now() - startTime,
        gScores: gScore,
        hScores,
        fScores: fScore,
        steps,
      };
    }

    openSet = openSet.filter((n) => n !== current);

    for (const neighbor in cities[current].neighbors) {
      const tentative = gScore[current] + cities[current].neighbors[neighbor];
      if (tentative < gScore[neighbor]) {
        cameFrom[neighbor] = current;
        gScore[neighbor] = tentative;
        fScore[neighbor] = tentative + heuristic(neighbor, goal);
        if (!openSet.includes(neighbor)) openSet.push(neighbor);
      }
    }
  }

  return null;
}

// Collect unique edges
export const edges: { from: string; to: string; distance: number }[] = [];
const seen = new Set<string>();
Object.keys(cities).forEach((c) => {
  Object.keys(cities[c].neighbors).forEach((n) => {
    const key = [c, n].sort().join("-");
    if (!seen.has(key)) {
      seen.add(key);
      edges.push({ from: c, to: n, distance: cities[c].neighbors[n] });
    }
  });
});
