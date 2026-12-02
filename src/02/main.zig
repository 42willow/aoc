const std = @import("std");
const utils = @import("utils");
const input = @embedFile("./input.txt");
const example = @embedFile("./example.txt");

pub fn main(init: std.process.Init) !void {
    const iterations = 1;
    const allocator = std.heap.smp_allocator;
    // const allocator = std.heap.page_allocator;

    try utils.benchPart("part 1", init.io, allocator, part1, input, iterations);
    try utils.benchPart("part 2", init.io, allocator, part2, input, iterations);
}

fn part1(allocator: std.mem.Allocator, data: []const u8) !u64 {
    _ = allocator;
    const end = std.mem.indexOfScalar(u8, data, '\n') orelse data.len;
    const instructions = data[0..end];
    const pattern = "roygbv";
    var dist: usize = 0;

    // std.debug.print("len {}\n", .{pattern.len});

    for (instructions) |target| {
        // std.debug.print("\nnew target: {}\n", .{target});
        dist += 1;
        var curr = pattern[(dist % pattern.len)];
        while (curr != target) {
            dist += 1;
            curr = pattern[(dist % pattern.len)];
            // std.debug.print("curr: {}, target: {}\n", .{ curr, target });
        }
        // std.debug.print("dist: {}\n", .{dist});
    }
    return dist;
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !u64 {
    const end = std.mem.indexOfScalar(u8, data, '\n') orelse data.len;
    const program = data[0..end];
    var dist: usize = 0;

    // std.debug.print("len {}\n", .{pattern.len});

    // preference target list
    // if on r, then r is preferable, otherwise v, b, g, etc.
    var waypoints: Waypoints = .empty;
    for (program) |char| {
        const waypoint: Waypoint = switch (char) {
            'r' => .r,
            'o' => .o,
            'y' => .y,
            'g' => .g,
            'b' => .b,
            'v' => .v,
            else => unreachable,
        };
        const gop = try waypoints.getOrPutValue(allocator, waypoint, 0);
        gop.value_ptr.* += 1;
    }

    var curr: Waypoint = Waypoint.r; // red is always first
    decrementWaypoint(.r, &waypoints);

    while (waypoints.count() != 0) {
        const target: Waypoint = furthestWaypoint(curr, waypoints);
        std.debug.print("target: {s}\n", .{@tagName(target)});

        dist += 1;
        curr = @fromBackingInt(@intCast(dist % WAYPOINT_COUNT));
        std.debug.print("{} - {s}\n", .{ dist, @tagName(curr) });
        while (curr != target) {
            dist += 1;
            curr = @fromBackingInt(@intCast(dist % WAYPOINT_COUNT));
            std.debug.print("{} - {s}\n", .{ dist, @tagName(curr) });
        }
        std.debug.print("\n", .{});

        // reached a waypoint
        decrementWaypoint(target, &waypoints);
    }

    return dist + 6;
}
const Waypoint = enum { r, o, y, g, b, v };
const Waypoints = std.hash_map.AutoHashMapUnmanaged(Waypoint, u16);
const WAYPOINT_COUNT: u3 = @typeInfo(Waypoint).@"enum".field_names.len; // 6

fn furthestWaypoint(curr: Waypoint, waypoints: Waypoints) Waypoint {
    const curr_idx: u8 = @backingInt(curr);

    for (0..WAYPOINT_COUNT) |step| {
        const backsteps: u8 = @intCast(step);
        const prev_idx: u8 = (curr_idx + WAYPOINT_COUNT - backsteps) % WAYPOINT_COUNT;
        const candidate: Waypoint = @fromBackingInt(@intCast(prev_idx));
        if (waypoints.contains(candidate)) {
            return candidate;
        }
    }
    unreachable;
}

fn decrementWaypoint(w: Waypoint, waypoints: *Waypoints) void {
    const entry = waypoints.getEntry(w);
    entry.?.value_ptr.* -= 1;
    if (entry.?.value_ptr.* == 0) {
        waypoints.removeByPtr(entry.?.key_ptr);
        std.debug.print("removed waypoint {s}, 0 left\n", .{@tagName(w)});
        return;
    }
    std.debug.print("decremented waypoint {s}, now {} left\n", .{ @tagName(w), entry.?.value_ptr.* });
}

// test "part 1" {
//     try utils.testPart("part 1 - 1", part1, "obbvb", @as(u64, 16));
//     try utils.testPart("part 1 - 2", part1, "roygbv", @as(u64, 11));
//     try utils.testPart("part 1 - 3", part1, "vbgyor", @as(u64, 30));
//     try utils.testPart("part 1 - 4", part1, "vvvvvv", @as(u64, 35));
// }

test "part 2" {
    try utils.testPart("part 2 - 1", part2, "rybryb", @as(u64, 32));
    try utils.testPart("part 2 - 2", part2, "vrvbvg", @as(u64, 33));
    try utils.testPart("part 2 - 3", part2, "groovyyoyo", @as(u64, 55));
    try utils.testPart("part 2 - 4", part2, "roygbvroygbvroygbv", @as(u64, 103));
}
