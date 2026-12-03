enum Tile {
  empty,
  roll,
  accessible,
}
type Grid = Tile[][];

export function parse(input: string) {
  let grid: Grid = [];
  for (const line of input.split("\n")) {
    const row = [];
    for (const char of line) {
      if (char === "@") {
        row.push(Tile.roll);
      } else {
        row.push(Tile.empty);
      }
    }
    grid.push(row);
  }
  return grid;
}

// for debugging purposes
export function _printGrid(grid: Grid) {
  for (const column of grid) {
    console.log(
      column
        .map((x) => {
          if (x === Tile.roll) {
            return "@";
          } else if (x === Tile.accessible) {
            return "x";
          } else {
            return ".";
          }
        })
        .join(""),
    );
  }
}

function setAccessible(grid: Grid, row: number, column: number): Grid {
  // skip tiles that are not roll
  if (grid[row]?.[column] !== Tile.roll) return grid;

  let adjacentCount = 0;

  const positions: [number, number][] = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ];

  for (const pos of positions) {
    if (grid[row + pos[0]]?.[column + pos[1]]) adjacentCount++;
  }

  if (adjacentCount < 4) {
    // mark accessible
    grid[row]![column] = Tile.accessible;
  }

  return grid;
}

// returns the number of accessible tiles removed
function removeAccessible(input: Grid): { grid: Grid; removedCount: number } {
  let grid = input;
  let removedCount = 0;

  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[0]!.length; j++) {
      if (grid[i]![j] === Tile.accessible) {
        removedCount++;
        grid[i]![j] = Tile.empty;
      }
    }
  }

  return {
    grid,
    removedCount,
  };
}

export function partOne(input: ReturnType<typeof parse>): string {
  let grid = input;

  // set accessible
  for (let i = 0; i < input.length; i++) {
    for (let j = 0; j < input[0]!.length; j++) {
      grid = setAccessible(grid, i, j);
    }
  }

  // count the number of accessible tiles
  let count = 0;
  for (const row of grid) {
    for (const tile of row) {
      if (tile === Tile.accessible) count++;
    }
  }
  // printGrid(grid);

  return count.toString();
}

export function partTwo(input: ReturnType<typeof parse>): string {
  let grid = input;
  let removedCount = 0;
  // printGrid(grid);

  // set accessible
  for (let i = 0; i < input.length; i++) {
    for (let j = 0; j < input[0]!.length; j++) {
      grid = setAccessible(grid, i, j);
    }
  }

  while (true) {
    // printGrid(grid);

    // remove accessible
    const output = removeAccessible(grid);
    grid = output.grid;
    // console.log("removed", output.removedCount);
    if (output.removedCount === 0) break;
    removedCount += output.removedCount;

    // set accessible
    for (let i = 0; i < input.length; i++) {
      for (let j = 0; j < input[0]!.length; j++) {
        grid = setAccessible(grid, i, j);
      }
    }
  }

  // printGrid(grid);

  return removedCount.toString();
}
