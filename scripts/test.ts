import path from "node:path";
import { info, parseAocArgs, usage, warn } from "./utils";

const { part, day, year, help } = parseAocArgs(undefined, { allowPart: true });
if (help) {
  usage("aoc test [part] [day] [year] [-p part] [-d day] [-y year]");
  process.exit(0);
}
await example(day, year, part);

export async function example(day: number, year: number, part?: 1 | 2) {
  const dayStr = day.toString().padStart(2, "0");
  const dir = path.join("src", year.toString(), `day${dayStr}`);

  const zigFile = path.join(dir, "main.zig");
  const bunTestFile = path.join(dir, "index.test.ts");

  const hasZig = await Bun.file(zigFile).exists();
  const hasBunTest = await Bun.file(bunTestFile).exists();

  if (!hasZig && !hasBunTest) {
    warn(`no main.zig or index.test.ts found in ${dir}`);
    process.exit(1);
  }

  let exitCode = 0;

  if (hasZig) {
    info(`running zig test for ${year} day ${day}${part ? ` part ${part}` : ""}...`);
    const zigArgs = ["zig", "test", path.basename(zigFile)];
    if (part) {
      zigArgs.push("--test-filter", `part ${part}`);
    }

    const zigProc = Bun.spawn(zigArgs, {
      cwd: dir,
      stdout: "inherit",
      stderr: "inherit",
    });
    exitCode = await zigProc.exited;
  }

  if (hasBunTest) {
    info(`running bun test for ${year} day ${day}${part ? ` part ${part}` : ""}...`);
    const bunProc = Bun.spawn(
      [
        "bun",
        "test",
        path.basename(bunTestFile),
        "--test-name-pattern",
        `day ${day} ${part ? `part ${part}` : ""}`.trim(),
      ],
      {
        cwd: dir,
        stdout: "inherit",
        stderr: "inherit",
      },
    );
    const bunCode = await bunProc.exited;
    if (bunCode !== 0) {
      exitCode = bunCode;
    }
  }

  process.exit(exitCode);
}
