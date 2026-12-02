import { styleText } from "node:util";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { existsSync } from "node:fs";
import { fetchInput, ApiError } from "./api";
import { error, info, usage, confirm, parseAocArgs } from "./utils";

const { day, year, help } = parseAocArgs(undefined, { allowPart: false });
if (help) {
  usage("aoc scaffold [day] [year] [-d day] [-y year]");
  process.exit(0);
}
await scaffold(day, year);

export async function scaffold(day: number, year: number) {
  const dayStr = day.toString().padStart(2, "0");
  const srcDir = path.join(import.meta.dirname, `../src/${year}`);
  const dayDir = path.join(srcDir, `day${dayStr}`);

  console.log(styleText(["magenta", "bold"], `🔧 scaffolding`));
  console.log(`${year}, day ${day}`);

  // fetch input
  info("fetching input...");
  const input = await fetchInput(day, year).catch((err) => {
    if (err instanceof ApiError) {
      if (err.status === 404) {
        error("input not available yet");
        process.exit(1);
      } else {
        error(err.message);
      }
    } else {
      error("unknown error fetching input");
      error(err);
    }
  });

  // check if directory exists
  if (existsSync(srcDir)) {
    const confirmed = await confirm("directory exists, do you wish to continue?");
    if (!confirmed) return;
  }

  await mkdir(srcDir, { recursive: true });

  const tsIndex = Bun.file("../templates/index.ts");
  const tsIndexTest = Bun.file("../templates/index.test.ts");
  const zigMain = Bun.file("../templates/index.test.ts");

  await Bun.write(path.join(dayDir, "index.ts"), tsIndex);
  await Bun.write(path.join(dayDir, "index.test.ts"), tsIndexTest);
  await Bun.write(path.join(dayDir, "main.zig"), zigMain);
  await Bun.write(path.join(dayDir, `input.txt`), input ?? "");
  await Bun.write(path.join(dayDir, `example.txt`), "");

  console.log(styleText(["gray"], "setup complete, have fun :)"));
}
