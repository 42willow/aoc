import { readdir } from "node:fs/promises";
import path from "node:path";
import { info, parseAocArgs, usage, warn, type Lang, type Part } from "./utils";

const { part, day, year, langs, help } = parseAocArgs(undefined, { allowPart: true });
if (help) {
  usage("aoc test [part] [day] [year] [-p part] [-d day] [-y year] [-l zig|ts]");
  process.exit(0);
}
await example(year, langs, part, day);

async function listScaffoldedDays(year: number): Promise<number[]> {
  const yearDir = path.join(import.meta.dirname, `../src/${year}`);
  const entries = await readdir(yearDir, { withFileTypes: true }).catch(() => []);

  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => /^day(\d{2})$/.exec(entry.name)?.[1])
    .filter((match): match is string => Boolean(match))
    .map((numStr) => Number.parseInt(numStr, 10))
    .filter((n) => n >= 1 && n <= 25)
    .sort((a, b) => a - b);
}

async function runDayTests(
  day: number,
  year: number,
  part: Part | undefined,
  langs: Lang[],
): Promise<number> {
  const dayStr = day.toString().padStart(2, "0");
  const dir = path.join(import.meta.dirname, `../src/${year}/day${dayStr}`);

  const zigFile = path.join(dir, "main.zig");
  const bunTestFile = path.join(dir, "index.test.ts");

  const fileExistsZig = await Bun.file(zigFile).exists();
  const fileExistsBunTest = await Bun.file(bunTestFile).exists();

  const wantZig = langs.includes("zig");
  const wantTs = langs.includes("ts");

  if (wantZig && !fileExistsZig && langs.length === 1) {
    warn(`no main.zig found in ${dir}`);
    return 1;
  }
  if (wantTs && !fileExistsBunTest && langs.length === 1) {
    warn(`no index.test.ts found in ${dir}`);
    return 1;
  }

  const runZig = wantZig && fileExistsZig;
  const runTs = wantTs && fileExistsBunTest;

  if (!runZig && !runTs) {
    warn(`no matching test files (${langs.join(", ")}) found in ${dir}`);
    return 1;
  }

  let exitCode = 0;

  if (runZig) {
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
    const zigCode = await zigProc.exited;
    if (zigCode !== 0) {
      exitCode = zigCode;
    }
  }

  if (runTs) {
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

  return exitCode;
}

export async function example(
  year: number,
  langs: Lang[] = ["zig", "ts"],
  part?: Part,
  day?: number,
) {
  const days = day !== undefined ? [day] : await listScaffoldedDays(year);

  if (days.length === 0) {
    warn(`no day directories found for year ${year}`);
    process.exit(1);
  }

  let exitCode = 0;
  for (const d of days) {
    const code = await runDayTests(d, year, part, langs);
    if (code !== 0) {
      exitCode = code;
    }
  }

  process.exit(exitCode);
}
