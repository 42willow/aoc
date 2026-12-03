import { parse, partOne, partTwo } from ".";
import { beforeAll, describe, test, expect } from "bun:test";
import path from "node:path";

const example = Bun.file(path.join(import.meta.dirname, "example.txt"));
let parsedInput: any;

describe("day 2", () => {
  beforeAll(async () => {
    parsedInput = parse(await example.text());
    // console.log(parsedInput);
  });
  test("part 1", () => {
    expect(partOne(parsedInput)).toBe("1227775554");
  });
  test("part 2", () => {
    expect(partTwo(parsedInput)).toBe("4174379265");
  });
});
