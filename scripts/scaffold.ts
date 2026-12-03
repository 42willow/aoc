import { styleText } from "node:util";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { existsSync } from "node:fs";
import { fetchInput, ApiError } from "./api";
import { error, getEst, info, usage, confirm, parseAocArgs, type Lang } from "./utils";

const { day, year, langs, help } = parseAocArgs(undefined, { allowPart: false });
if (help) {
  usage("aoc scaffold [day] [year] [-d day] [-y year] [-l zig|ts]");
  process.exit(0);
}
await scaffold(day, year, langs);

async function writeIfMissing(
  targetPath: string,
  content: string | ReturnType<typeof Bun.file>,
): Promise<"created" | "skipped"> {
  if (existsSync(targetPath)) {
    info(`skipping existing ${path.basename(targetPath)}`);
    return "skipped";
  }
  await Bun.write(targetPath, content);
  return "created";
}

export async function scaffold(
  day: number | undefined,
  year: number,
  langs: Lang[] = ["zig", "ts"],
) {
  const [defaultDay] = getEst();
  const targetDay = day ?? defaultDay;
  const dayStr = targetDay.toString().padStart(2, "0");
  const templatesDir = path.join(import.meta.dirname, "../templates");
  const dayDir = path.join(import.meta.dirname, `../src/${year}/day${dayStr}`);

  console.log(styleText(["magenta", "bold"], `🔧 scaffolding`));
  console.log(`${year}, day ${targetDay} (${langs.join(", ")})`);

  const targets: Array<{ path: string; content: string | ReturnType<typeof Bun.file> }> = [
    { path: path.join(dayDir, "example.txt"), content: "" },
  ];

  if (langs.includes("ts")) {
    const testTemplate = await Bun.file(path.join(templatesDir, "index.test.ts")).text();
    const renderedTest = testTemplate.replaceAll("${day}", String(targetDay));

    targets.push(
      {
        path: path.join(dayDir, "index.ts"),
        content: Bun.file(path.join(templatesDir, "index.ts")),
      },
      {
        path: path.join(dayDir, "index.test.ts"),
        content: renderedTest,
      },
    );
  }

  if (langs.includes("zig")) {
    targets.push({
      path: path.join(dayDir, "main.zig"),
      content: Bun.file(path.join(templatesDir, "main.zig")),
    });
  }

  const inputPath = path.join(dayDir, "input.txt");
  const needInput = !existsSync(inputPath);
  if (needInput) {
    targets.push({ path: inputPath, content: "" });
  }

  const existingTargets = targets.filter((t) => existsSync(t.path));
  if (existingTargets.length > 0) {
    const confirmed = await confirm(
      `${existingTargets.length} target file(s) already exist and will be skipped; continue?`,
    );
    if (!confirmed) {
      process.exit(0);
    }
  }

  let input = "";
  if (needInput) {
    info("fetching input...");
    input = await fetchInput(targetDay, year).catch((err) => {
      if (err instanceof ApiError) {
        if (err.status === 404) {
          error("input not available yet");
          process.exit(1);
        } else {
          error(err.message);
        }
      } else {
        error("unknown error fetching input");
        error(String(err));
      }
      return "";
    });

    const inputTarget = targets.find((t) => t.path === inputPath);
    if (inputTarget) {
      inputTarget.content = input ?? "";
    }
  }

  await mkdir(dayDir, { recursive: true });

  const results = await Promise.all(targets.map((t) => writeIfMissing(t.path, t.content)));

  const createdCount = results.filter((r) => r === "created").length;
  if (createdCount === 0) {
    info("nothing new to scaffold");
  } else {
    console.log(styleText(["gray"], `setup complete (${createdCount} created), have fun :)`));
  }
  process.exit(0);
}
