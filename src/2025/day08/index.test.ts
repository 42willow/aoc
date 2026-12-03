import { parse, partOne, partTwo, printJunctions } from ".";
import { beforeAll, describe, test, expect } from "bun:test";
import path from "node:path";

const example = Bun.file(path.join(import.meta.dirname, "example.txt"));
let parsedInput: any;

describe("day 8", () => {
  beforeAll(async () => {
    parsedInput = parse(await example.text());
    // printJunctions(parsedInput);
  });
  test.skip("part 1", () => {
    expect(partOne(parsedInput)).toBe("40");
  });
  test.skip("part 2", () => {
    expect(partTwo(parsedInput)).toBe("");
  });
});
