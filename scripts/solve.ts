import { styleText } from "node:util";
import path from "node:path";
import { submitAnswer } from "./api";
import { confirm, error, getEst, parseAocArgs, usage, warn, type Lang, type Part } from "./utils";

const { part, day, year, langs, help } = parseAocArgs(undefined, {
  allowPart: true,
  requirePart: true,
});
if (help) {
  usage("aoc solve <part> [day] [year] [-p part] [-d day] [-y year] [-l zig|ts]");
  process.exit(0);
}
await solve(part!, day, year, langs);

async function runTsSolution(dayDir: string, part: Part): Promise<string> {
  const tsPath = path.join(dayDir, "index.ts");
  const inputFile = Bun.file(path.join(dayDir, "input.txt"));
  const mod = await import(tsPath);
  const input = mod.parse(await inputFile.text());
  const answer = part === 1 ? await mod.partOne(input) : await mod.partTwo(input);
  return answer === undefined || answer === null ? "" : answer.toString();
}

async function runZigSolution(dayDir: string, part: Part): Promise<string> {
  const proc = Bun.spawn(["zig", "run", "main.zig", "--", part.toString()], {
    cwd: dayDir,
    stdout: "pipe",
    stderr: "inherit",
  });

  const stdoutText = await new Response(proc.stdout).text();
  const exitCode = await proc.exited;

  if (exitCode !== 0) {
    throw new Error(`zig run failed with exit code ${exitCode}`);
  }

  const lines = stdoutText.trim().split(/\r?\n/).filter(Boolean);
  return lines.at(-1) ?? "";
}

export async function solve(
  part: Part,
  day: number | undefined,
  year: number,
  langs: Lang[] = ["zig", "ts"],
) {
  const [defaultDay] = getEst();
  const targetDay = day ?? defaultDay;
  const dayStr = targetDay.toString().padStart(2, "0");
  const dayDir = path.join(import.meta.dirname, `../src/${year}/day${dayStr}`);

  const zigFile = path.join(dayDir, "main.zig");
  const tsFile = path.join(dayDir, "index.ts");

  const fileExistsZig = await Bun.file(zigFile).exists();
  const fileExistsTs = await Bun.file(tsFile).exists();

  const wantZig = langs.includes("zig");
  const wantTs = langs.includes("ts");

  if (wantZig && !fileExistsZig && langs.length === 1) {
    error(`no main.zig found in ${dayDir}`);
    process.exit(1);
  }
  if (wantTs && !fileExistsTs && langs.length === 1) {
    error(`no index.ts found in ${dayDir}`);
    process.exit(1);
  }

  const runZig = wantZig && fileExistsZig;
  const runTs = wantTs && fileExistsTs;

  if (!runZig && !runTs) {
    error(`no matching solution files (${langs.join(", ")}) found in ${dayDir}`);
    process.exit(1);
  }

  console.log(
    styleText(["magenta", "bold"], "solving ") +
      `${year}, day ${targetDay} (part ${part}) [${[runZig && "zig", runTs && "ts"].filter(Boolean).join(", ")}]`,
  );

  let answer: string;
  try {
    console.log(styleText(["gray"], "running solution..."));
    if (runZig && runTs) {
      const [zigAns, tsAns] = await Promise.all([
        runZigSolution(dayDir, part),
        runTsSolution(dayDir, part),
      ]);
      console.log(`zig answer: ${zigAns || "(empty)"}`);
      console.log(`ts answer:  ${tsAns || "(empty)"}`);

      if (!zigAns || !tsAns) {
        warn("one or both solutions returned no answer");
        process.exit(0);
      }
      if (zigAns !== tsAns) {
        error("zig and ts answers disagree; aborting submission");
        process.exit(1);
      }
      answer = zigAns;
    } else if (runZig) {
      answer = await runZigSolution(dayDir, part);
    } else {
      answer = await runTsSolution(dayDir, part);
    }
  } catch (err) {
    error("failed to run solution:");
    error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }

  if (!answer) {
    warn("no answer returned from solve function");
    process.exit(0);
  }

  console.log(styleText(["green", "bold"], `answer: ${answer}`));

  const confirmed = await confirm("submit answer?");
  if (!confirmed) {
    console.log(styleText(["gray"], "answer not submitted"));
    process.exit(0);
  }

  const correct = await submitAnswer(targetDay, year, part, answer).catch((err) => {
    error(err instanceof Error ? err.message : String(err));
    return undefined;
  });

  if (correct === undefined) {
    process.exit(1);
  }

  if (correct) {
    console.log(styleText(["green", "bold"], "✓ correct answer!"));
  } else {
    console.log(styleText(["red", "bold"], "✗ incorrect answer"));
  }
  process.exit(0);
}
