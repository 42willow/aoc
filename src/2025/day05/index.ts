type Range = [number, number];
type Ranges = Range[];

export function parse(input: string) {
  const parts = input.split("\n\n");
  const ranges: Ranges = parts[0]!.split("\n").map((line) => {
    return line.split("-").map((x) => parseInt(x)) as [number, number];
  });
  let ids: number[] = parts[1]!.split("\n").map((x) => parseInt(x));
  ids.pop();

  return { ranges, ids };
}

function checkIfFresh(id: number, ranges: Ranges) {
  for (const range of ranges) {
    if (range[0] <= id && range[1] >= id) {
      return true;
    }
  }
  return false;
}

export function partOne(input: ReturnType<typeof parse>): string {
  let count = 0;
  for (const id of input.ids) {
    if (checkIfFresh(id, input.ranges)) {
      count++;
    }
  }
  return count.toString();
}

export function partTwo(input: ReturnType<typeof parse>): string {
  let ranges = input.ranges;
  let retries = 0;
  let recentNumber = Infinity;

  while (true) {
    // take the first value out from start
    const value = input.ranges.shift() as Range;

    let overlaps = false;

    // loop through ranges and check if overlapping
    for (const [i, range] of ranges.entries()) {
      if (value![0] <= range[1] && range[0] <= value![1]) {
        // ranges overlap, combine
        overlaps = true;
        const removed = ranges.splice(i, 1)[0];

        // append combined range
        ranges.push([Math.min(removed![0], value![0]), Math.max(removed![1], value![1])]);
      }
    }

    // if didn't overlap, put back at end
    if (!overlaps) ranges.push(value);

    if (recentNumber === ranges.length) {
      retries++;
    } else {
      retries = 0;
    }
    if (retries > ranges.length) break;

    recentNumber = ranges.length;
  }

  let count = 0;
  for (const range of ranges) {
    count += range[1] - range[0] + 1;
  }
  return count.toString();
}
