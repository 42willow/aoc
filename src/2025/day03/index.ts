type Bank = number[];

export function parse(input: string) {
  let output: Bank[] = [];
  const lines = input.split("\n");
  lines.pop();

  for (const line of lines) {
    let bank: Bank = [];
    for (const char of line) {
      bank.push(parseInt(char));
    }
    output.push(bank);
  }

  return output;
}

// find the index of the first occurence of the largest number
function findMaxIndex(array: number[]): number {
  const maxIndex = array.indexOf(Math.max(...array));
  if (maxIndex === -1) throw new Error(`max index was not found in ${array}`);
  return maxIndex;
}

export function findMaxJoltage(bank: Bank, digits: number): number {
  // console.log(`processing bank ${bank.join("")}`);

  const maxIndexes: number[] = [];

  for (let i = 0; i < digits; i++) {
    let nthIndex;

    let lower = 0;
    let upper: number | undefined = -digits + i + 1;
    if (upper === 0) upper = undefined;

    if (i !== 0) {
      const prevIndex = maxIndexes[i - 1]!;
      lower = prevIndex + 1;
    }

    const subArray = bank.slice(lower, upper);

    nthIndex = lower + findMaxIndex(subArray);
    maxIndexes.push(nthIndex);
  }

  const maxJoltage = parseInt(maxIndexes.map((i) => bank[i]!.toString()).join(""));
  // console.log(`maxJoltage is ${maxJoltage}`);
  // console.log("--------");
  return maxJoltage;
}

function findMaxJoltageSum(banks: Bank[], digits: number): number {
  const maxJoltages: number[] = [];

  for (const bank of banks) {
    maxJoltages.push(findMaxJoltage(bank, digits));
  }

  return maxJoltages.reduce((acc, curr) => acc + curr);
}

export function partOne(input: ReturnType<typeof parse>): string {
  return findMaxJoltageSum(input, 2).toString();
}

export function partTwo(input: ReturnType<typeof parse>): string {
  return findMaxJoltageSum(input, 12).toString();
}
