export function parse(input: string) {
  const lines = input.split("\n");
  lines.pop();
  let output = [];
  for (const line of lines) {
    const count = parseInt(line.slice(1));
    output.push({
      dir: line[0],
      count,
    });
  }
  return output;
}

export function partOne(input: ReturnType<typeof parse>): string {
  let pos = 50;
  let count = 0;

  for (const move of input) {
    if (move.dir === "L") {
      pos -= move.count;
    } else {
      pos += move.count;
    }

    // wrapping
    while (pos < 0) pos += 100;
    while (pos > 99) pos -= 100;

    // add to zero count
    if (pos === 0) count++;
  }

  return count.toString();
}

export function partTwo(input: ReturnType<typeof parse>): string {
  let pos = 50;
  let count = 0;

  for (const move of input) {
    for (let i = 0; i < move.count; i++) {
      if (move.dir === "L") {
        pos--;
      } else {
        pos++;
      }

      // wrapping
      if (pos < 0) pos += 100;
      if (pos > 99) pos -= 100;

      // add to zero count
      if (pos === 0) count++;
    }
  }

  return count.toString();
}
