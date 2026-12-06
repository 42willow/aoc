const std = @import("std");
const input = @embedFile("./input.txt");
const example = @embedFile("./example.txt");

const Lights = std.AutoHashMapUnmanaged(u32, std.ArrayListUnmanaged(u32));

fn part1(allocator: std.mem.Allocator, data: []const u8) !u64 {
    var lights: Lights = .empty;
    defer {
        var it = lights.valueIterator();
        while (it.next()) |list| list.deinit(allocator);
        lights.deinit(allocator);
    }

    var lines = std.mem.tokenizeScalar(u8, data, '\n');
    while (lines.next()) |line| {
        var sides = std.mem.splitScalar(u8, line, '-');
        const lhs = try std.fmt.parseInt(u32, sides.next().?, 10);
        var neighbors = std.mem.tokenizeScalar(u8, sides.next().?, ',');
        while (neighbors.next()) |n_str| {
            const rhs = try std.fmt.parseInt(u32, n_str, 10);
            try addNeighbour(allocator, &lights, lhs, rhs);
            try addNeighbour(allocator, &lights, rhs, lhs);
        }
    }

    var visited: std.AutoHashMapUnmanaged(u32, void) = .empty;
    defer visited.deinit(allocator);

    var prev: std.AutoHashMapUnmanaged(u32, void) = .empty;
    defer prev.deinit(allocator);

    var it = lights.iterator();
    while (it.next()) |light| {
        if (light.value_ptr.items.len < 4) {
            try visited.put(allocator, light.key_ptr.*, {});
            try prev.put(allocator, light.key_ptr.*, {});
        }
    }

    return try peel(allocator, &lights, &prev, &visited);
}

fn peel(
    allocator: std.mem.Allocator,
    lights: *const Lights,
    prev: *std.AutoHashMapUnmanaged(u32, void),
    visited: *std.AutoHashMapUnmanaged(u32, void),
) !u32 {
    while (true) {
        var next: std.AutoHashMapUnmanaged(u32, void) = .empty;
        errdefer next.deinit(allocator);

        var it = lights.iterator();
        while (it.next()) |light| {
            const id = light.key_ptr.*;
            if (visited.contains(id)) continue;

            for (light.value_ptr.items) |n| {
                if (prev.contains(n)) {
                    try next.put(allocator, id, {});
                    break;
                }
            }
        }

        if (next.count() == 0) {
            next.deinit(allocator);
            return error.NoRemainingLight;
        }

        var next_it = next.iterator();
        while (next_it.next()) |entry| {
            try visited.put(allocator, entry.key_ptr.*, {});
        }

        if (next.count() == 1) {
            const last_id = next.iterator().next().?.key_ptr.*;
            next.deinit(allocator);
            return last_id;
        }

        prev.deinit(allocator);
        prev.* = next;
    }
}

fn addNeighbour(
    allocator: std.mem.Allocator,
    connections: *Lights,
    from: u32,
    to: u32,
) !void {
    const gop = try connections.getOrPut(allocator, from);
    if (!gop.found_existing) gop.value_ptr.* = .empty;
    if (std.mem.indexOfScalar(u32, gop.value_ptr.items, to) == null) {
        try gop.value_ptr.append(allocator, to);
    }
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !u64 {
    _ = allocator;

    // get first line
    const line = data[0 .. std.mem.indexOfScalar(u8, data, '\n') orelse data.len];
    _ = line;

    return 0;
}

test "part 1" {
    try std.testing.expectEqual(@as(u64, 6), part1(std.testing.allocator, example));
    try std.testing.expectEqual(@as(u64, 1552), part1(std.testing.allocator, input));
}

test "part 2" {
    try std.testing.expectEqual(@as(u64, 0), part2(std.testing.allocator, example));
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
