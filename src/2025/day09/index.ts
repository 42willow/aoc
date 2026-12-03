type Pos = {
  x: number;
  y: number;
};

export function parse(input: string) {
  let lines = input.split("\n");
  lines.pop();
  let output: Pos[] = [];
  for (const line of lines) {
    const parts = line.split(",");

    output.push({
      x: parseInt(parts[0]!),
      y: parseInt(parts[1]!),
    });
  }
  return output;
}

function getArea(points: [Pos, Pos]) {
  return (Math.abs(points[0].x - points[1].x) + 1) * (Math.abs(points[0].y - points[1].y) + 1);
}

function outlineTiles(tiles: Pos[]) {
  const lines: Pos[] = [];

  for (let i = 0; i < tiles.length; i++) {
    const { x: x1, y: y1 } = tiles[i]!;
    const { x: x2, y: y2 } = tiles[(i + 1) % tiles.length]!; // modulo to loop back to first

    if (y1 === y2) {
      if (x1 < x2) {
        for (let x = x1; x <= x2; x++) {
          lines.push({ x, y: y1 });
        }
      } else {
        for (let x = x1; x >= x2; x--) {
          lines.push({ x, y: y1 });
        }
      }
    } else if (x1 === x2) {
      if (y1 < y2) {
        for (let y = y1; y <= y2; y++) {
          lines.push({ x: x1, y });
        }
      } else {
        for (let y = y1; y >= y2; y--) {
          lines.push({ x: x1, y });
        }
      }
    }
  }
  return lines;
}

export function partOne(input: ReturnType<typeof parse>): string {
  console.log("size", input.length);
  let maxArea = -Infinity;
  let maxPoints: [Pos, Pos] | undefined;

  for (const pos1 of input) {
    for (const pos2 of input) {
      if (pos1 === pos2) continue;

      const area = getArea([pos1, pos2]);

      if (area > maxArea) {
        maxArea = area;
        maxPoints = [pos1, pos2];
      }
    }
  }

  console.log("maxArea", maxArea);
  console.log(maxPoints);
  return maxArea.toString();
}

const minX = (pos1: Pos, pos2: Pos) => Math.min(pos1.x, pos2.x);
const maxX = (pos1: Pos, pos2: Pos) => Math.max(pos1.x, pos2.x);
const minY = (pos1: Pos, pos2: Pos) => Math.min(pos1.y, pos2.y);
const maxY = (pos1: Pos, pos2: Pos) => Math.max(pos1.y, pos2.y);

export function partTwo(input: ReturnType<typeof parse>): string {
  let tiles = input;
  printGrid(tiles);

  tiles.push(...outlineTiles(tiles));
  printGrid(tiles);

  const outlines = tiles.map(({ x, y }) => ({ x: x + 0.5, y: y + 0.5 }));

  let maxArea = -Infinity;
  let maxPoints;

  for (const pos1 of input) {
    outerLoop: for (const pos2 of input) {
      const area = getArea([pos1, pos2]);

      // ensure no edge of the loop cuts through the interior of the rectangle
      for (const boundary of outlines) {
        if (
          boundary.x > minX(pos1, pos2) &&
          boundary.x < maxX(pos1, pos2) &&
          boundary.y < minY(pos1, pos2) &&
          boundary.y > maxY(pos1, pos2)
        ) {
          // cuts through bonudary, continue outer for loop
          continue outerLoop;
        }
      }

      if (area > maxArea) {
        maxArea = area;
        maxPoints = [pos1, pos2];
      }
    }
  }

  console.log(maxPoints);

  return maxArea.toString();
}

function printGrid(tiles: Pos[]): void {
  const minX = 0;
  const maxX = Math.max(...tiles.map((tile) => tile.x));
  const minY = 0;
  const maxY = Math.max(...tiles.map((tile) => tile.y));

  for (let y = minY; y <= maxY; y++) {
    let row = "";
    for (let x = minX; x <= maxX; x++) {
      if (tiles.some((t) => t.x === x && t.y === y)) {
        row += "X";
      } else {
        row += ".";
      }
    }
    console.log(row.trim());
  }

  console.log();
}
