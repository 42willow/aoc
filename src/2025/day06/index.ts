type Problem = {
  numbers: number[];
  operator: "+" | "*";
};

export function parse(input: string): string[] {
  let lines = input.split("\n");
  lines.pop();
  if (lines === undefined) throw new Error("lines is undefined");

  return lines;
}

function calculateTotal(problems: Problem[]): number {
  let total = 0;

  for (const problem of problems) {
    if (problem.operator === "+") {
      total += problem.numbers.reduce((acc, curr) => acc + curr);
    } else {
      total += problem.numbers.reduce((acc, curr) => acc * curr);
    }
  }

  return total;
}

export function partOne(lines: ReturnType<typeof parse>): string {
  let problems: Problem[] = [];

  const problemsCount = lines[0]!.split(" ").filter((x) => x !== "").length;

  for (let i = 0; i < problemsCount; i++) {
    let numbers = [];
    let operator;

    for (const [j, line] of lines.entries()) {
      const parts = line.split(" ").filter((x) => x !== "");

      if (j < lines.length - 1) {
        numbers.push(parseInt(parts[i]!.trim()));
      } else {
        operator = parts[i];
      }
    }

    problems.push({
      numbers: numbers as Problem["numbers"],
      operator: operator as Problem["operator"],
    });
  }
  let total = 0;

  for (const problem of problems) {
    if (problem.operator === "+") {
      total += problem.numbers.reduce((acc, curr) => acc + curr);
    } else {
      total += problem.numbers.reduce((acc, curr) => acc * curr);
    }
  }

  return total.toString();
}

export function partTwo(lines: ReturnType<typeof parse>): string {
  let problems: Problem[] = [];

  // for each problem, operator signals the start of a problem (last line)
  let buffer: Problem | null = null;

  // upper bound is exclusive
  function getNumber(columnIndex: number): number {
    const chars: string[] = [];

    for (const [i, line] of lines.entries()) {
      if (i === lines.length - 1) continue;
      chars.push(line.charAt(columnIndex));
    }

    return parseInt(chars.join(""));
  }

  for (const [col, char] of lines[lines.length - 1]!.split("").entries()) {
    // console.log(col, char);
    if (char !== " ") {
      // we have a new problem!

      // add current problem to list
      if (buffer !== null) {
        buffer.numbers.pop();
        // console.log("problem finished", buffer);
        problems.push(buffer);
      }

      // reset and populate buffer
      buffer = {
        numbers: [getNumber(col)],
        operator: char as Problem["operator"],
      };
    } else if (buffer !== null) {
      // continue the previous problem
      const number = getNumber(col);
      buffer.numbers.push(number);
    } else {
      console.log(buffer);
      throw new Error("unreachable code");
    }
  }

  // add last buffer
  if (buffer !== null) problems.push(buffer);

  return calculateTotal(problems).toString();
}
