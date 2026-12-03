import { parse, partOne, partTwo } from ".";
import { beforeAll, describe, test, expect } from "bun:test";
import path from "node:path";

const example = Bun.file(path.join(import.meta.dirname, "example.txt"));
let parsedInput: any;

describe("day 1", () => {
  beforeAll(async () => {
    parsedInput = parse(await example.text());
    // console.log(parsedInput);
  });
  test("part 1", () => {
    expect(partOne(parsedInput)).toBe("3");
  });
  test("part 2", () => {
    expect(partTwo(parsedInput)).toBe("6");
    expect(partTwo(parse("R1000\n"))).toBe("10");
  });
});
