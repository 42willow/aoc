type Junction = {
  x: number;
  y: number;
  z: number;
  connections: Set<number>;
};

export function parse(input: string): Junction[] {
  let output: Junction[] = [];
  const lines = input.split("\n");
  lines.pop();

  for (const line of lines) {
    const parts = line.split(",");
    output.push({
      x: parseInt(parts[0]!),
      y: parseInt(parts[1]!),
      z: parseInt(parts[2]!),
      connections: new Set(),
    });
  }

  return output;
}

function calcDistance(p0: Junction, p1: Junction): number {
  return Math.hypot(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z);
}

// two junction boxes that are closest together but aren't already directly connected
// returns a sorted list of junction index pairs from furthest to closest
function findDistances(junctions: Junction[]): [number, number][] {
  // each pair is always [smallest index, largest index] - [largest index, smallest index] are not included
  // key is distance
  let junctionPairs: Record<number, [number, number]> = {};

  for (let i = 0; i < junctions.length; i++) {
    for (let j = junctions.length - 1; j > i; j--) {
      if (i === j) throw new Error("i === j"); // this shouldn't happen, right?
      if (isConnected(junctions, [i, j])) {
        console.log("connected, skipping");
        continue;
      }

      junctionPairs[calcDistance(junctions[i]!, junctions[j]!)] = [i, j];
    }
  }

  return Object.entries(junctionPairs)
    .sort((a, b) => parseInt(b[0]) - parseInt(a[0]))
    .map(([_key, value]) => value);
}

function isConnected(junctions: Junction[], indexes: [number, number]): boolean {
  return junctions[indexes[0]]!.connections.has(indexes[1]) && junctions[indexes[1]]!.connections.has(indexes[0]);
}

function linkJunctions(input: Junction[], ids: [number, number]): Junction[] {
  let output: Junction[] = input;

  output[ids[0]]!.connections.add(ids[1]);
  output[ids[1]]!.connections.add(ids[0]);

  return output;
}

function getCircuits(junctions: Junction[]): number[][] {
  let circuits: number[][] = [];

  for (let i = 0; i < junctions.length; i++) {
    if (circuits.flat().includes(i)) continue;

    const output = getCircuit(junctions[i]!, junctions);
    circuits.push(output);
  }

  return circuits;
}

function getCircuit(junction: Junction, junctions: Junction[]): number[] {
  let visitedJunctions: number[] = [];

  // returns number of recursive connections
  function walk(junction: Junction): number[] {
    for (const connection of junction.connections) {
      if (!visitedJunctions.includes(connection)) {
        visitedJunctions.push(connection);
        walk(junctions[connection]!);
      }
    }
    return visitedJunctions;
  }

  return walk(junction);
}

export function partOne(input: ReturnType<typeof parse>): string {
  let junctions = input;

  const distances = findDistances(junctions);
  console.log(distances);

  for (let i = 0; i < 1000; i++) {
    // for (let i = 0; i < 10; i++) {
    let shortest = distances.pop();
    if (shortest === undefined) throw new Error(`shortest is undefined at index ${i}`);

    junctions = linkJunctions(junctions, shortest);
    // printJunctions(junctions);
  }

  const circuits = getCircuits(junctions);
  console.log(circuits);
  // console.log(circuits.map((x) => x.length));

  return circuits
    .map((x) => x.length)
    .sort((a, b) => b - a)
    .slice(0, 3)
    .reduce((acc, curr) => acc * curr, 1)
    .toString();
}

export function partTwo(input: ReturnType<typeof parse>): string {
  let junctions = input;
  let output = -1;

  const distances = findDistances(junctions);
  console.log(distances);

  while (getCircuits(junctions).length > 1) {
    // console.log(getCircuits(junctions).length);
    const shortest = distances.pop();
    if (!shortest) throw new Error("could not find shortest");

    if (getCircuits(junctions).length === 2) {
      output = junctions[shortest[0]]!.x * junctions[shortest[1]]!.x;
    }

    junctions = linkJunctions(junctions, shortest);
  }

  printJunctions(junctions);
  return output.toString();
}

export function printJunctions(junctions: Junction[]) {
  console.log("---------");
  console.log("junctions");
  for (const [i, junction] of junctions.entries()) {
    console.log(`${i}: ${junction.x}, ${junction.y}, ${junction.z} (connections: ${Array.from(junction.connections)})`);
  }
  console.log("---------");
}
