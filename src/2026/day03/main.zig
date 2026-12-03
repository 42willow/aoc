const std = @import("std");
const input = @embedFile("./input.txt");
const example_1 = @embedFile("./example_1.txt");
const example_2 = @embedFile("./example_2.txt");

fn part1(allocator: std.mem.Allocator, data: []const u8) !u64 {
    var lines = std.mem.tokenizeScalar(u8, data, '\n');
    const w = lines.peek().?.len;

    var grid: std.ArrayListUnmanaged(u8) = .empty;
    defer grid.deinit(allocator);

    // populate grid
    while (lines.next()) |line| {
        try grid.appendSlice(allocator, line);
    }
    const h = grid.items.len / w;

    // for (0..h) |y| {
    //     std.debug.print("{s}\n", .{grid.items[y * w ..][0..w]});
    // }

    // go through and find squares, with the top left corner, a square has equal sides!
    var count: u64 = 0;
    for (0..h) |y| {
        for (0..w) |x| {
            const cell_idx = y * w + x;
            const cell = grid.items[cell_idx];
            if (cell == '.') continue;

            for (1..@min(w - x, h - y)) |size| {
                if (grid.items[cell_idx + size] == '#' and
                    grid.items[cell_idx + w * size] == '#' and
                    grid.items[cell_idx + w * size + size] == '#')
                {
                    count += 1;
                }
            }
        }
    }

    return count;
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !u64 {
    var lines = std.mem.tokenizeScalar(u8, data, '\n');
    const uw: usize = lines.peek().?.len;

    var grid: std.ArrayListUnmanaged(u8) = .empty;
    defer grid.deinit(allocator);

    // populate grid
    while (lines.next()) |line| {
        try grid.appendSlice(allocator, line);
    }
    const uh: usize = grid.items.len / uw;

    // for (0..uh) |y| {
    //     std.debug.print("{s}\n", .{grid.items[y * uw ..][0..uw]});
    // }

    // go through and find squares, with the top left corner, a square has equal sides!
    var count: u64 = 0;
    var y: isize = 0;
    const w: isize = @intCast(uw);
    const h: isize = @intCast(uh);
    while (y < uh) : (y += 1) {
        var x: isize = 0;
        while (x < uw) : (x += 1) {
            if (!isTree(grid.items, w, h, x, y)) continue;

            var dy: isize = 0;
            while (y + dy < uh) : (dy += 1) {
                var dx: isize = 1;
                while (x + dx < uw) : (dx += 1) {
                    const rx = x + dx;
                    const ry = y + dy;

                    const bx = x + dx - dy;
                    const by = y + dy + dx;

                    const lx = x - dy;
                    const ly = y + dx;

                    if (isTree(grid.items, w, h, rx, ry) and
                        isTree(grid.items, w, h, bx, by) and
                        isTree(grid.items, w, h, lx, ly))
                    {
                        count += 1;
                    }
                }
            }
        }
    }

    return count;
}

fn isTree(grid: []const u8, w: isize, h: isize, x: isize, y: isize) bool {
    if (x < 0 or y < 0 or x >= w or y >= h) return false;
    return grid[@intCast(y * w + x)] == '#';
}

test "part 1" {
    try std.testing.expectEqual(@as(u64, 1), part1(std.testing.allocator, example_1));
}

test "part 2" {
    try std.testing.expectEqual(@as(u64, 5), part2(std.testing.allocator, example_1));
    try std.testing.expectEqual(@as(u64, 1), part2(std.testing.allocator, example_2));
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
