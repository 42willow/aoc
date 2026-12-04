const std = @import("std");
const input = @embedFile("./input.txt");
const exampleOne = @embedFile("./example.txt");
const exampleTwo = @embedFile("./example_2.txt");

fn part1(allocator: std.mem.Allocator, data: []const u8) !u64 {
    var barcodes = std.ArrayList([]const u8).empty;
    defer barcodes.deinit(allocator);

    var it = std.mem.tokenizeScalar(u8, data, '\n');
    while (it.next()) |barcode| {
        try barcodes.append(allocator, barcode);
    }

    var count: usize = 0;

    // loop through each line / barcode
    for (barcodes.items, 1..) |barcode, i| {
        // if (i != 2) continue; // DEBUG
        std.debug.print("{d}: {s}\n", .{ i, barcode }); // DEBUG

        // ok so we need to see whats the smallest repeating pattern that goes the whole way (minus cutoff)
        // to do this we get a slice [0 .. upper], where upper is exclusive
        // once we've reached the upper, the for loop is finshed, and we give up and just do the whole length

        var found_pattern = false;

        // loop through each potential pattern
        var pattern_buf: [1024]u8 = undefined;
        find: for (1..barcode.len) |upper| {
            @memcpy(pattern_buf[0..upper], barcode[0..upper]);
            var pattern: []u8 = pattern_buf[0..upper];

            // std.debug.print("\n[0..{}] {s}\n", .{ upper, pattern });

            // check every character in barcode against pattern[index % pattern.len]
            // replace any wildcards with a char if necessary
            for (barcode, 0..) |c, idx| {
                const j = idx % pattern.len;
                if (c == '?' or c == pattern[j]) {
                    continue;
                } else if (pattern[j] == '?') {
                    pattern[j] = c;
                    // std.debug.print("         [idx: {}] wildcard resolved, new pattern: {s}\n", .{ idx, pattern });
                } else {
                    // std.debug.print("         [idx: {}] '{c}' != '{c}', abandoning pattern\n", .{ idx, c, pattern[j] });
                    // give up on this pattern and try the next
                    continue :find;
                }
            }

            // only reached if every character in barcode matched
            found_pattern = true;
            std.debug.print("matched pattern: {s}\n", .{pattern});
            count += pattern.len;
            break :find; // stop searching, go onto next barcode
        }

        if (!found_pattern) {
            std.debug.print("didn't find match for this barcode, using full count\n", .{});
            count += barcode.len;
        }
    }

    return count;
}

fn part2(allocator: std.mem.Allocator, data: []const u8) !u64 {
    const barcode = try std.mem.replaceOwned(u8, allocator, data, "\n", "");
    defer allocator.free(barcode);

    var count: usize = 0;

    // ok so we need to see whats the smallest repeating pattern that goes the whole way (minus cutoff)
    // to do this we get a slice [0 .. upper], where upper is exclusive
    // once we've reached the upper, the for loop is finshed, and we give up and just do the whole length

    var found_pattern = false;

    // loop through each potential pattern
    var pattern_buf: [2048]u8 = undefined;
    find: for (1..barcode.len) |upper| {
        @memcpy(pattern_buf[0..upper], barcode[0..upper]);
        var pattern: []u8 = pattern_buf[0..upper];

        // std.debug.print("\n[0..{}] {s}\n", .{ upper, pattern });

        // check every character in barcode against pattern[index % pattern.len]
        // replace any wildcards with a char if necessary
        for (barcode, 0..) |c, idx| {
            const j = idx % pattern.len;
            if (c == '?' or c == pattern[j]) {
                continue;
            } else if (pattern[j] == '?') {
                pattern[j] = c;
                // std.debug.print("         [idx: {}] wildcard resolved, new pattern: {s}\n", .{ idx, pattern });
            } else {
                // std.debug.print("         [idx: {}] '{c}' != '{c}', abandoning pattern\n", .{ idx, c, pattern[j] });
                // give up on this pattern and try the next
                continue :find;
            }
        }

        // only reached if every character in barcode matched
        found_pattern = true;
        std.debug.print("matched pattern: {s}\n", .{pattern});
        count += pattern.len;
        break :find; // stop searching, go onto next barcode
    }

    if (!found_pattern) {
        std.debug.print("didn't find match for this barcode, using full count\n", .{});
        count += barcode.len;
    }

    return count;
}

test "part 1" {
    try std.testing.expectEqual(@as(u64, 16), part1(std.testing.allocator, exampleOne));
}

test "part 2" {
    try std.testing.expectEqual(@as(u64, 16), part2(std.testing.allocator, exampleTwo));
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
