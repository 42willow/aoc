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

fn part1(allocator: std.mem.Allocator, data: []const u8) !u32 {
    var map: std.hash_map.AutoHashMapUnmanaged(u16, u16) = .empty;
    defer map.deinit(allocator);
    var lines = std.mem.tokenizeScalar(u8, data, '\n');

    while (lines.next()) |line| {
        const num = try std.fmt.parseInt(u16, line, 10); // base 10
        // get or put number in map
        const gop = try map.getOrPut(allocator, num);
        if (gop.found_existing) {
            gop.value_ptr.* += 1;
        } else {
            gop.value_ptr.* = 1;
        }
    }

    // // debug log
    // {
    //     // std.debug.print("Hello, {s}!\n", .{"World"});
    //     var it = map.iterator();
    //     while (it.next()) |entry| {
    //         std.debug.print("{}: {}\n", .{ entry.key_ptr.*, entry.value_ptr.* });
    //     }
    // }

    // find three highest entries in hashmap
    // init array of three
    const Entry = struct {
        key: u16,
        value: u16,
    };
    var slots: [3]?Entry = @splat(null);
    var count: u2 = 0;

    // scan through each item in hashmap
    var it = map.iterator();
    while (it.next()) |entry| {
        const k: u16 = entry.key_ptr.*;
        const v: u16 = entry.value_ptr.*;
        if (count < 3) {
            slots[count] = .{ .key = k, .value = v };
            count += 1;
        } else {
            // find smallest entry
            var min_index: u2 = 0;
            for (slots, 0..) |slot, i| {
                if (slot.?.value < slots[min_index].?.value) {
                    min_index = @intCast(i);
                }
            }

            // replace with current item if larger
            if (v > slots[min_index].?.value) {
                slots[min_index] = .{ .key = k, .value = v };
            }
        }
    }

    // for each item, compare with the array, if value is higher, add it
    var product: u32 = 1;
    for (slots) |slot| {
        std.debug.print("slot {}: {}\n", .{ slot.?.key, slot.?.value });
        product *= slot.?.key;
    }

    std.debug.print("product: {}\n", .{product});
    return product;
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !i64 {
    _ = allocator;
    _ = data;
    return 0;
}

test "part 1" {
    try std.testing.expectEqual(@as(i64, 186276), try part1(std.testing.allocator, example));
}

// test "part 2" {
//     try std.testing.expectEqual(@as(i64, 193050), try part1(std.testing.allocator, example));
// }
