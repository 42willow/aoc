const std = @import("std");
const input = @embedFile("./input.txt");

fn part1(data: []const u8) !u64 {
    const pattern = "roygbv";
    const instructions = data[0 .. std.mem.indexOfScalar(u8, data, '\n') orelse data.len];
    var dist: u64 = 0;

    for (instructions) |target| {
        while (true) {
            dist += 1;
            if (pattern[(dist % pattern.len)] == target) break;
        }
    }

    return dist;
}

fn part2(data: []const u8) !u64 {
    const pattern = "roygbv";
    const instructions = data[0 .. std.mem.indexOfScalar(u8, data, '\n') orelse data.len];

    // stores the number of each waypoint remaining
    // the loop populates this list
    var counts: [pattern.len]usize = @splat(0);
    for (instructions) |char| {
        const i = std.mem.indexOfScalar(u8, pattern, char) orelse unreachable;
        counts[i] += 1;
    }

    var dist: u64 = 0;
    var remaining: u64 = instructions.len; // waypoints left to be consumed

    // always start at r
    // consume 'r' and advance 6
    counts[0] -= 1;
    remaining -= 1;
    dist += 6;

    while (remaining > 0) {
        const curr_idx = dist % pattern.len;
        const target_idx = furthestIndex(curr_idx, &counts, pattern.len);

        while (true) {
            dist += 1;
            if (dist % pattern.len == target_idx) break;
        }

        counts[target_idx] -= 1;
        remaining -= 1;
    }

    return dist;
}

// steps backwards in the pattern (wrapped around) until a suitable position is found
fn furthestIndex(curr_idx: usize, counts: *const [6]usize, len: usize) usize {
    for (0..len) |step| {
        // need to add len here otherwise there's an integer overflow before the modulus is applied
        const candidate_idx = (curr_idx + len - step) % len;
        if (counts[candidate_idx] > 0) {
            return candidate_idx;
        }
    }
    unreachable;
}

test "part 1" {
    try std.testing.expectEqual(part1("obbvb"), @as(u64, 16));
    try std.testing.expectEqual(part1("roygbv"), @as(u64, 11));
    try std.testing.expectEqual(part1("vbgyor"), @as(u64, 30));
    try std.testing.expectEqual(part1("vvvvvv"), @as(u64, 35));
}

test "part 2" {
    try std.testing.expectEqual(part2("rybryb"), @as(u64, 32));
    try std.testing.expectEqual(part2("vrvbvg"), @as(u64, 33));
    try std.testing.expectEqual(part2("groovyyoyo"), @as(u64, 55));
    try std.testing.expectEqual(part2("roygbvroygbvroygbv"), @as(u64, 103));
}

pub fn main(init: std.process.Init) !void {
    const args = try init.minimal.args.toSlice(init.arena.allocator());

    if (args.len < 2) {
        std.debug.print("usage: main <1|2>\n", .{});
        return error.MissingPart;
    }

    const ans: u64 = if (std.mem.eql(u8, args[1], "1"))
        try part1(input)
    else if (std.mem.eql(u8, args[1], "2"))
        try part2(input)
    else
        return error.InvalidPart;

    var stdout_buf: [64]u8 = undefined;
    var stdout_writer = std.Io.File.stdout().writer(init.io, &stdout_buf);
    const stdout = &stdout_writer.interface;
    try stdout.print("{}\n", .{ans});
    try stdout.flush();
}
