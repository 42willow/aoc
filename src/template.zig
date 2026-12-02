const std = @import("std");
const input = @embedFile("./inputs/01.txt");
const example = @embedFile("./examples/01.txt");

pub fn main() !void {
    var safe: std.heap.SafeAllocator = .init(std.heap.page_allocator, .{});
    defer _ = safe.deinit();
    const allocator = safe.allocator();

    std.debug.print("Part 1: {}\n", .{try part1(allocator, input)});
    std.debug.print("Part 2: {}\n", .{try part2(allocator, input)});
}

fn part1(allocator: std.mem.Allocator, data: []const u8) !i64 {
    _ = allocator;
    var lines = std.mem.tokenizeScalar(u8, data, '\n');
    while (lines.next()) |line| {
        _ = line;
    }
    return 0;
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !i64 {
    _ = allocator;
    _ = data;
    return 0;
}

test "part 1" {
    try std.testing.expectEqual(@as(i64, 0), try part1(std.testing.allocator, example));
}

test "part 2" {
    try std.testing.expectEqual(@as(i64, 0), try part2(std.testing.allocator, example));
}
