const std = @import("std");
const input = @embedFile("./input.txt");
const example = @embedFile("./example.txt");

fn part1(allocator: std.mem.Allocator, data: []const u8) !u64 {
    _ = allocator;
    const line = data[0 .. std.mem.indexOfScalar(u8, data, '\n') orelse data.len];
    var visited: std.StaticBitSet(10000) = .empty;

    pressButtons(&visited, line, 0, 3);

    var count: usize = 0;
    var it = visited.iterator(.{});
    while (it.next()) |val| {
        count += val;
        // std.debug.print("{}\n", .{val});
    }
    return count;
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !u64 {
    _ = allocator;
    const line = data[0 .. std.mem.indexOfScalar(u8, data, '\n') orelse data.len];
    var visited: std.StaticBitSet(10000) = .empty;

    pressButtons(&visited, line, 0, null);

    var count: usize = 0;
    var it = visited.iterator(.{});
    while (it.next()) |val| {
        count += val;
    }
    return count;
}

fn pressButtons(visited: *std.StaticBitSet(10000), line: []const u8, val: usize, max_depth: ?u8) void {
    const next_depth: ?u8 = if (max_depth) |d| blk: {
        if (d == 0) return;
        break :blk d - 1;
    } else null;

    var it = std.mem.splitScalar(u8, line, ' ');
    while (it.next()) |raw_btn| {
        const btn = std.mem.trim(u8, raw_btn, "[]");
        const res = pressButton(val, btn) catch continue;
        if (!visited.isSet(res) or max_depth != null) {
            visited.set(res);
            pressButtons(visited, line, res, next_depth);
        }
    }
}

fn pressButton(value: usize, btn: []const u8) !usize {
    var buf: [24]u8 = undefined;

    const next_value = if (btn.len == 1) // append
        value * 10 + try std.fmt.charToDigit(btn[0], 10)
    else if (btn.len == 2 and btn[0] == '*') // multiply
        value * try std.fmt.charToDigit(btn[1], 10)
    else if (btn.len == 2 and btn[0] == '/') // divide
        value / try std.fmt.charToDigit(btn[1], 10)
    else if (std.mem.eql(u8, btn, "oct")) blk: { // octal
        const s = try std.fmt.bufPrint(&buf, "{o}", .{value});
        break :blk try std.fmt.parseInt(usize, s, 10);
    } else if (std.mem.eql(u8, btn, "bksp"))
        value / 10
    else if (btn.len == 4 and btn[2] == '>') blk: { // replace
        const s = try std.fmt.bufPrint(&buf, "{d}", .{value});
        std.mem.replaceScalar(u8, s, btn[0], btn[3]);
        break :blk try std.fmt.parseInt(usize, s, 10);
    } else unreachable;

    return if (next_value <= 9999) next_value else error.ValueOutOfBounds;
}

test "part 1" {
    try std.testing.expectEqual(@as(u64, 4268), part1(std.testing.allocator, example));
    try std.testing.expectEqual(@as(u64, 18997), part1(std.testing.allocator, input));
}

test "part 2" {
    try std.testing.expectEqual(@as(u64, 35332647), part2(std.testing.allocator, example));
    try std.testing.expectEqual(@as(u64, 41593922), part2(std.testing.allocator, input));
}

pub fn main(init: std.process.Init) !void {
    var safe: std.heap.SafeAllocator = .init(std.heap.page_allocator, .{});
    defer _ = safe.deinit();
    const allocator = safe.allocator();

    const args = try init.minimal.args.toSlice(init.arena.allocator());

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
    var stdout_writer = std.Io.File.stdout().writer(init.io, &stdout_buf);
    const stdout = &stdout_writer.interface;
    try stdout.print("{}\n", .{ans});
    try stdout.flush();
}
