import { styleText } from "node:util";
import path from "node:path";
import { submitAnswer } from "./api";
import { confirm, error, parseAocArgs, usage, warn } from "./utils";

const { part, day, year, help } = parseAocArgs(undefined, {
  allowPart: true,
  requirePart: true,
});
if (help) {
  usage("aoc solve <part> [day] [year] [-p part] [-d day] [-y year]");
  process.exit(0);
}
await solve(part!, day, year);

async function runTsSolution(dayDir: string, part: 1 | 2): Promise<string> {
  const tsPath = path.join(dayDir, "index.ts");
  const inputFile = Bun.file(path.join(dayDir, "input.txt"));
  const mod = await import(tsPath);
  const input = mod.parse(await inputFile.text());
  const answer = part === 1 ? await mod.partOne(input) : await mod.partTwo(input);
  return answer === undefined || answer === null ? "" : answer.toString();
}

async function runZigSolution(dayDir: string, part: 1 | 2): Promise<string> {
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

export async function solve(part: 1 | 2, day: number, year: number) {
  const dayStr = day.toString().padStart(2, "0");
  const dayDir = path.join(import.meta.dirname, `../src/${year}/day${dayStr}`);

  const zigFile = path.join(dayDir, "main.zig");
  const tsFile = path.join(dayDir, "index.ts");

  const hasZig = await Bun.file(zigFile).exists();
  const hasTs = await Bun.file(tsFile).exists();

  if (!hasZig && !hasTs) {
    error(`no main.zig or index.ts found in ${dayDir}`);
    process.exit(1);
  }

  console.log(styleText(["magenta", "bold"], "solving ") + `${year}, day ${day} (part ${part})`);

  let answer: string;
  try {
    console.log(styleText(["gray"], "running solution..."));
    if (hasZig) {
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
    return;
  }

  console.log(styleText(["green", "bold"], `answer: ${answer}`));

  const confirmed = await confirm("submit answer?");
  if (!confirmed) {
    console.log(styleText(["gray"], "answer not submitted"));
    return;
  }

  const correct = await submitAnswer(day, year, part, answer).catch((err) => {
    error(err.message);
    return undefined;
  });

  if (correct === undefined) return;

  if (correct) {
    console.log(styleText(["green", "bold"], "✓ correct answer!"));
  } else {
    console.log(styleText(["red", "bold"], "✗ incorrect answer"));
  }
}
