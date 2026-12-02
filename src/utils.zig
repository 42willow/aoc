const std = @import("std");

pub fn testPart(
    comptime label: []const u8,
    comptime func: anytype,
    comptime example: []const u8,
    comptime expected: anytype,
) !void {
    const output = try func(std.testing.allocator, example);
    std.debug.print("{s} output: {any}\n\n", .{ label, output });
    try std.testing.expectEqual(expected, output);
}

pub fn benchPart(
    comptime label: []const u8,
    io: std.Io,
    allocator: std.mem.Allocator,
    comptime func: anytype,
    data: []const u8,
    iterations: usize,
) !void {
    // warmup
    _ = try func(allocator, data);

    // measure benchmark
    const start = std.Io.Clock.now(.awake, io);
    for (0..iterations) |_| {
        const res = try func(allocator, data);
        std.mem.doNotOptimizeAway(res);
    }
    const elapsed = start.durationTo(std.Io.Clock.now(.awake, io));

    const total_ns: i128 = elapsed.toNanoseconds();
    const avg_ns: f64 = @as(f64, @floatFromInt(total_ns)) / @as(f64, @floatFromInt(iterations));
    const output = try func(allocator, data);

    std.debug.print("{s}:\n", .{label});
    std.debug.print("avg: {d:.1} ns ({d:.3} µs)\n", .{ avg_ns, avg_ns / 1_000.0 });
    std.debug.print("output: {}\n\n", .{output});
}
