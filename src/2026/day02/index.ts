export function parse(input: string) {
  return input.split("\n")[0]!;
}

export function partOne(input: ReturnType<typeof parse>): number {
  const pattern = "roygbv";
  let dist = 0;

  for (const target of input) {
    while (true) {
      dist += 1;
      if (pattern[dist % pattern.length] == target) break;
    }
  }

  return dist;
}

export function partTwo(input: ReturnType<typeof parse>): number {
  const pattern = "roygbv";
  let counts = [0, 0, 0, 0, 0, 0];

  for (const char of input) {
    const i = pattern.indexOf(char);
    counts[i]! += 1;
  }

  var dist = 0;
  var remaining = input.length;

  counts[0]! -= 1;
  remaining -= 1;
  dist += 6;

  while (remaining > 0) {
    const curr_idx = dist % pattern.length;
    const target_idx = furthestIndex(curr_idx, counts, pattern.length);

    while (true) {
      dist += 1;
      if (dist % pattern.length == target_idx) break;
    }

    counts[target_idx]! -= 1;
    remaining -= 1;
  }

  return dist;
}

function furthestIndex(curr_idx: number, counts: number[], len: number) {
  for (let i = 0; i < len; i++) {
    const candidate_idx = (curr_idx + len - i) % len;
    if (counts[candidate_idx]! > 0) {
      return candidate_idx;
    }
  }
}
