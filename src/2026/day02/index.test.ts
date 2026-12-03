import { partOne, partTwo } from ".";
import { describe, test, expect } from "bun:test";

describe("day 2", () => {
  test("part 1", () => {
    expect(partOne("obbvb")).toBe(16);
    expect(partOne("roygbv")).toBe(11);
    expect(partOne("vbgyor")).toBe(30);
    expect(partOne("vvvvvv")).toBe(35);
  });
  test("part 2", () => {
    expect(partTwo("rybryb")).toBe(32);
    expect(partTwo("vrvbvg")).toBe(33);
    expect(partTwo("groovyyoyo")).toBe(55);
    expect(partTwo("roygbvroygbvroygbv")).toBe(103);
  });
});
