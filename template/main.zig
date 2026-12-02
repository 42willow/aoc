const std = @import("std");
const input = @embedFile("./input.txt");
const example = @embedFile("./example.txt");

pub fn main() !void {
    var safe: std.heap.SafeAllocator = .init(std.heap.page_allocator, .{});
    defer _ = safe.deinit();
    const allocator = safe.allocator();

    std.debug.print("part 1: {}\n", .{try part1(allocator, input)});
    std.debug.print("part 2: {}\n", .{try part2(allocator, input)});
}

fn part1(allocator: std.mem.Allocator, data: []const u8) !u64 {
    _ = allocator;

    // get lines
    var lines = std.mem.tokenizeScalar(u8, data, '\n');
    while (lines.next()) |line| {
        _ = line;
    }

    return 0;
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !u64 {
    _ = allocator;

    // get first line
    const line = data[0 .. std.mem.indexOfScalar(u8, data, '\n') orelse data.len];
    _ = line;

    return 0;
}

test "part 1" {
    try std.testing.expectEqual(part1(std.testing.allocator, example), @as(u64, 0));
}

test "part 2" {
    try std.testing.expectEqual(part2(std.testing.allocator, example), @as(u64, 0));
}
