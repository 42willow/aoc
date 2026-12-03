type Tile = "S" | "." | "^" | number;
type Grid = Tile[][];

export function parse(input: string): Grid {
  let lines = input.split("\n");
  lines.pop();
  return lines.map((line) => line.split("") as Tile[]);
}

export function partOne(input: ReturnType<typeof parse>): string {
  let total = 0;
  let grid = input;

  for (let i = 1; i < input.length; i++) {
    const output = extendBeam(input[i - 1]!, input[i]!);
    grid[i] = output.output;
    total += output.splitCount;
  }

  return total.toString();
}

export function partTwo(input: ReturnType<typeof parse>): string {
  let total = 0;
  let grid = input;

  for (let i = 1; i < input.length; i++) {
    const output = extendBeam(input[i - 1]!, input[i]!);
    grid[i] = output.output;
  }

  for (const tile of input[input.length - 1]!) {
    if (typeof tile === "number") total += tile;
  }
  // printGrid(grid);
  return total.toString();
}

function _printGrid(grid: Tile[][]): void {
  console.log("\n------grid-----");
  for (const line of grid) {
    console.log(line.join(""));
  }
  console.log("---------------\n");
}

function extendBeam(source: Tile[], target: Tile[]) {
  const output: Tile[] = target;

  let splitCount = 0;

  // extend beams to empty space
  for (let i = 0; i < source.length; i++) {
    if (target[i] === ".") {
      if (typeof source[i] === "number") {
        output[i] = source[i]!;
      } else if (source[i] === "S") {
        output[i] = 1;
      }
    }
  }
  // split beams
  const splitOutput = (index: number, source: number) => {
    if (output[index] === ".") {
      output[index] = source;
    } else if (typeof output[index] === "number") {
      output[index] += source;
    }
  };

  for (let i = 0; i < source.length; i++) {
    if (typeof source[i] === "number" && target[i] === "^") {
      const inputBeam = source[i] as number;
      splitCount++;
      splitOutput(i - 1, inputBeam);
      splitOutput(i + 1, inputBeam);
    }
  }
  return {
    output,
    splitCount,
  };
}
