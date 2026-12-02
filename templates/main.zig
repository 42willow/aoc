const std = @import("std");
const input = @embedFile("./input.txt");
const example = @embedFile("./example.txt");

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

pub fn main() !void {
    var safe: std.heap.SafeAllocator = .init(std.heap.page_allocator, .{});
    defer _ = safe.deinit();
    const allocator = safe.allocator();

    const args = try std.process.argsAlloc(allocator);
    defer std.process.argsFree(allocator, args);

    if (args.len < 2) {
        std.debug.print("usage: main <1|2>\n", .{});
        return error.MissingPart;
    }

    const ans: u64 = if (std.mem.eql(u8, args[1], "1"))
        try part1(allocator, input)
    else if (std.mem.eql(u8, args[1], "2"))
        try part2(allocator, input)
    else
        return error.InvalidPart;

    var stdout_buf: [64]u8 = undefined;
    var stdout_writer = std.fs.File.stdout().writer(&stdout_buf);
    const stdout = &stdout_writer.interface;
    try stdout.print("{}\n", .{ans});
    try stdout.flush();
}
