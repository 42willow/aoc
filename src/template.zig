const std = @import("std");
const utils = @import("utils");
const input = @embedFile("./input.txt");
const example = @embedFile("./example.txt");

pub fn main(init: std.process.Init) !void {
    const iterations = 1_000;
    const allocator = std.heap.smp_allocator;
    // const allocator = std.heap.page_allocator;

    try utils.benchPart("part 1", init.io, allocator, part1, input, iterations);
    try utils.benchPart("part 2", init.io, allocator, part2, input, iterations);
}

fn part1(allocator: std.mem.Allocator, data: []const u8) !u64 {
    _ = allocator;
    var lines = std.mem.tokenizeScalar(u8, data, '\n');
    while (lines.next()) |line| {
        _ = line;
    }
    return 0;
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !u64 {
    _ = allocator;
    var lines = std.mem.tokenizeScalar(u8, data, '\n');
    while (lines.next()) |line| {
        _ = line;
    }
    return 0;
}

test "part 1" {
    try utils.testPart("part 1", part1, example, @as(u64, 0));
}

test "part 2" {
    try utils.testPart("part 2", part2, example, @as(u64, 0));
}
