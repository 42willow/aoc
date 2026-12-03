type Range = [string, string];

export function parse(input: string): Range[] {
  let output = [];
  const ranges = input.split("\n")[0]!.split(",");
  for (const range of ranges) {
    output.push(range.split("-") as Range);
  }
  return output;
}

function sumInvalidIds(input: ReturnType<typeof parse>, isValidId: (id: string) => Boolean) {
  const invalidIds = [];
  for (const range of input) {
    // console.log(`\ndoing ${range}`);

    // step through each number in range and check if invalid
    for (let id = Number(range[0]); id <= Number(range[1]); id++) {
      const isValid = isValidId(id.toString());
      // console.log(isValid);
      if (!isValid) {
        // console.log(`found invalid id ${id}`);
        invalidIds.push(id);
      }
    }
  }
  return invalidIds.reduce((acc, curr) => acc + curr).toString();
}

export function partOne(input: ReturnType<typeof parse>): string {
  const isValidId = (id: string) => {
    const midpoint = Math.ceil(id.length / 2);
    const left = id.slice(0, midpoint);
    const right = id.slice(midpoint);
    // console.log(left, right);
    return left !== right;
  };

  return sumInvalidIds(input, isValidId);
}

export function partTwo(input: ReturnType<typeof parse>): string {
  const isValidId = (id: string) => {
    const isGroupsOf = (count: number, id: string) => {
      if (id.length % count !== 0) {
        // console.log(`id ${id} not divisible by ${count}, not in groups of ${count}`);
        return false;
      }
      const group = id.slice(0, count);
      return group.repeat(id.length / count) === id;
    };
    // go through each potential group count up until half the length
    for (let i = 1; i < id.length; i++) {
      if (isGroupsOf(i, id)) {
        // console.log(`id ${id} is in groups of ${i}, invalid!`);
        return false;
      } else {
        // console.log(`id ${id} is not in groups of ${i}`);
      }
    }
    return true;
  };

  return sumInvalidIds(input, isValidId);
}
