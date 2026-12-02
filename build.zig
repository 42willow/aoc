const std = @import("std");

const days = [_][]const u8{
    "01",
    "02",
    // "03",
};

pub fn build(b: *std.Build) void {
    const target = b.standardTargetOptions(.{});
    const optimize = b.standardOptimizeOption(.{});

    for (days) |day| {
        addDay(b, target, optimize, day);
    }
}

fn createDayModule(
    b: *std.Build,
    target: std.Build.ResolvedTarget,
    optimize: std.builtin.OptimizeMode,
    entry_path: []const u8,
) *std.Build.Module {
    const utils_mod = b.createModule(.{
        .root_source_file = b.path("src/utils.zig"),
        .target = target,
        .optimize = optimize,
    });

    return b.createModule(.{
        .root_source_file = b.path(entry_path),
        .target = target,
        .optimize = optimize,
        .imports = &.{
            .{ .name = "utils", .module = utils_mod },
        },
    });
}

fn addDay(
    b: *std.Build,
    target: std.Build.ResolvedTarget,
    optimize: std.builtin.OptimizeMode,
    day: []const u8,
) void {
    const entry_path = b.fmt("src/{s}/main.zig", .{day});
    const day_mod = createDayModule(b, target, optimize, entry_path);
    const bench_mod = createDayModule(b, target, .ReleaseFast, entry_path);

    const exe = b.addExecutable(.{
        .name = b.fmt("day{s}", .{day}),
        .root_module = day_mod,
    });
    addRunStep(b, exe, b.fmt("run-{s}", .{day}), b.fmt("run day {s}", .{day}), true, false);

    const bench_exe = b.addExecutable(.{
        .name = b.fmt("day{s}-bench", .{day}),
        .root_module = bench_mod,
    });
    addRunStep(b, bench_exe, b.fmt("bench-{s}", .{day}), b.fmt("benchmark day {s} (ReleaseFast)", .{day}), false, false);

    const day_tests = b.addTest(.{
        .root_module = day_mod,
    });
    addRunStep(b, day_tests, b.fmt("test-{s}", .{day}), b.fmt("run tests for day {s}", .{day}), false, true);
}

fn addRunStep(
    b: *std.Build,
    artifact: *std.Build.Step.Compile,
    step_name: []const u8,
    description: []const u8,
    passthrough_args: bool,
    always_run: bool,
) void {
    const run_cmd = b.addRunArtifact(artifact);
    run_cmd.has_side_effects = always_run;
    if (passthrough_args) {
        run_cmd.addPassthruArgs();
    }

    const step = b.step(step_name, description);
    step.dependOn(&run_cmd.step);
}
