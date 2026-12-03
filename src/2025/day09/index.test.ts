import { parse, partOne, partTwo } from ".";
import { beforeAll, describe, test, expect } from "bun:test";
import path from "node:path";

const example = Bun.file(path.join(import.meta.dirname, "example.txt"));
let parsedInput: any;

describe("day 9", () => {
  beforeAll(async () => {
    parsedInput = parse(await example.text());
    // console.log(parsedInput);
  });
  test.skip("part 1", () => {
    expect(partOne(parsedInput)).toBe("");
  });
  test.skip("part 2", () => {
    expect(partTwo(parsedInput)).toBe("");
  });
});
