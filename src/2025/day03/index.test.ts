import { findMaxJoltage, parse, partOne, partTwo } from ".";
import { beforeAll, describe, test, expect } from "bun:test";
import path from "node:path";

const example = Bun.file(path.join(import.meta.dirname, "example.txt"));
let parsedInput: any;

describe("day 3", () => {
  beforeAll(async () => {
    parsedInput = parse(await example.text());
    // console.log(parsedInput);
  });
  test("part 1", () => {
    expect(partOne(parsedInput)).toBe("357");
  });
  test("part 2", () => {
    expect(partTwo(parsedInput)).toBe("3121910778619");
  });
  test.skip("find max joltage", () => {
    const output = findMaxJoltage(
      "461233987461772".split("").map((char) => Number(char)),
      12,
    );
    console.log("out", output);
  });
});
