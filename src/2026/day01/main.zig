const std = @import("std");
const input = @embedFile("./input.txt");
const example = @embedFile("./example.txt");

fn part1(allocator: std.mem.Allocator, data: []const u8) !u64 {
    return solve(allocator, data, .highest);
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !u64 {
    return solve(allocator, data, .lowest);
}

const Ids = std.hash_map.AutoHashMapUnmanaged(u16, u16);
const Entry = struct {
    key: u16,
    value: u16,
};
const Side = enum { highest, lowest };

fn solve(allocator: std.mem.Allocator, data: []const u8, side: Side) !u64 {
    var ids = try parse(allocator, data);
    defer ids.deinit(allocator);
    const slots = findThree(&ids, side);
    var product: u64 = 1;
    for (slots) |slot| {
        product *= slot.?.key;
    }
    // std.debug.print("product: {}\n", .{product});
    return product;
}

fn parse(allocator: std.mem.Allocator, data: []const u8) !Ids {
    var ids: Ids = .empty;
    errdefer ids.deinit(allocator);

    var lines = std.mem.tokenizeScalar(u8, data, '\n');
    while (lines.next()) |line| {
        const num = try std.fmt.parseInt(u16, line, 10); // base 10
        const gop = try ids.getOrPutValue(allocator, num, 0);
        gop.value_ptr.* += 1;
    }

    return ids;
}

fn findThree(ids: *const Ids, side: Side) [3]?Entry {
    var slots: [3]?Entry = @splat(null);
    var count: usize = 0;

    // scan through each entry in hashmap
    var it = ids.iterator();
    while (it.next()) |entry| {
        const candidate = Entry{
            .key = entry.key_ptr.*,
            .value = entry.value_ptr.*,
        };

        // populate hashmap
        if (count < 3) {
            slots[count] = candidate;
            count += 1;
            continue;
        }

        // find the item that will be replaced by the candidate if suitable
        var worst_index: usize = 0;
        var cutoff_value = slots[0].?.value;
        for (slots[1..], 1..) |slot, i| {
            if ((side == .highest and slot.?.value < cutoff_value) or
                (side == .lowest and slot.?.value > cutoff_value))
            {
                worst_index = i;
                cutoff_value = slot.?.value;
            }
        }

        // replace with current item if larger or smaller
        if ((side == .highest and candidate.value > cutoff_value) or
            (side == .lowest and candidate.value < cutoff_value))
        {
            slots[worst_index] = candidate;
        }
    }

    return slots;
}

test "part 1" {
    try std.testing.expectEqual(part1(std.testing.allocator, example), @as(u64, 186276));
}

test "part 2" {
    try std.testing.expectEqual(part2(std.testing.allocator, example), @as(u64, 193050));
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
