import { parseArgs as nodeParseArgs } from "node:util";
import { styleText } from "node:util";
import readline from "node:readline";

export function getEst(): [day: number, year: number] {
  const now = new Date();
  const estDate = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  if (estDate.getMonth() !== 11) {
    error("it's not december!");
  }
  return [estDate.getDate(), estDate.getFullYear()];
}

export function warn(msg: string) {
  console.warn(styleText(["yellow", "bold"], "[WARN] ") + msg);
}

export function error(msg: string) {
  console.error(styleText(["red", "bold"], "[ERROR] ") + msg);
}

export function info(msg: string) {
  console.log(styleText(["gray"], msg));
}

export function usage(msg: string) {
  console.log(styleText(["magenta", "bold"], "usage: ") + msg);
}

export function confirm(msg: string) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise<boolean>((resolve) => {
    rl.question(styleText(["gray"], `${msg} (y/N) `), (ans) => {
      rl.close();
      resolve(ans.toLowerCase() === "y");
    });
  });
}

export type Part = 1 | 2;
export type Lang = "zig" | "ts";

export interface ParsedAocArgs {
  part?: Part;
  day?: number;
  year: number;
  langs: Lang[];
  help: boolean;
}

export interface ParseAocOptions {
  allowPart?: boolean;
  requirePart?: boolean;
}

function normaliseLang(raw: string): Lang {
  switch (raw.trim().toLowerCase()) {
    case "z":
    case "zig":
      return "zig";
    case "t":
    case "ts":
    case "bun":
      return "ts";
    default:
      throw new Error(`lang must be zig or ts, got "${raw}"`);
  }
}

function resolveLangs(rawLangs: string[] | undefined): Lang[] {
  if (!rawLangs || rawLangs.length === 0) {
    return ["zig", "ts"];
  }

  const parsed = rawLangs
    .flatMap((entry) => entry.split(","))
    .map((part) => part.trim())
    .filter(Boolean)
    .map(normaliseLang);

  return [...new Set(parsed)];
}

export function parseAocArgs(
  argv: string[] = process.argv.slice(2),
  opts: ParseAocOptions = {},
): ParsedAocArgs {
  const { allowPart = true, requirePart = false } = opts;

  const { values, positionals } = nodeParseArgs({
    args: argv,
    allowPositionals: true,
    strict: false,
    options: {
      part: { type: "string", short: "p" },
      day: { type: "string", short: "d" },
      year: { type: "string", short: "y" },
      lang: { type: "string", short: "l", multiple: true },
      help: { type: "boolean", short: "h" },
    },
  });

  const help = Boolean(values.help);
  const [defaultDay, defaultYear] = getEst();

  let rawPart: string | undefined;
  let rawDay: string | undefined;
  let rawYear: string | undefined;

  if (allowPart) {
    rawPart = typeof values.part === "string" ? values.part : positionals[0];
    rawDay = typeof values.day === "string" ? values.day : positionals[1];
    rawYear = typeof values.year === "string" ? values.year : positionals[2];
  } else {
    rawDay = typeof values.day === "string" ? values.day : positionals[0];
    rawYear = typeof values.year === "string" ? values.year : positionals[1];
  }

  let part: Part | undefined;
  if (rawPart !== undefined) {
    const n = Number.parseInt(rawPart, 10);
    if (n !== 1 && n !== 2) {
      throw new Error(`part must be 1 or 2, got "${rawPart}"`);
    }
    part = n;
  } else if (requirePart && !help) {
    throw new Error("part argument is required (-p/--part or first positional)");
  }

  const year = rawYear !== undefined ? Number.parseInt(rawYear, 10) : defaultYear;

  if (Number.isNaN(year) || year < 2015) {
    throw new Error(`year is invalid, got "${rawYear}"`);
  }

  let day: number | undefined;
  if (rawDay !== undefined) {
    const parsedDay = Number.parseInt(rawDay, 10);
    if (Number.isNaN(parsedDay) || parsedDay < 1 || parsedDay > 25) {
      throw new Error(`day must be between 1 and 25, got "${rawDay}"`);
    }
    day = parsedDay;
  } else if (rawYear === undefined) {
    day = defaultDay;
  }

  const langs = resolveLangs(values.lang as string[] | undefined);

  return { part, day, year, langs, help };
}
