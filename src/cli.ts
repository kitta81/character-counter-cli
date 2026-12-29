#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import {
  countText,
  formatCounts,
  formatCountsJson,
  sumCounts,
  type FormatCountsOptions,
  type TextCounts,
} from "./count.js";
import { assertLabelUsable, extractLabel } from "./args.js";
import { getVersion } from "./version.js";

const HELP = `文字数カウンターCLI

使い方:
  character-counter-cli [ファイル...]
  cat file.txt | character-counter-cli

ファイルを指定しない場合は標準入力を数えます。
文字数（空白・改行含む／空白除く）・行数・単語数・文数・段落数・最も長い行／最も短い行の文字数・行の文字数の中央値・UTF-8バイト数を表示します。

オプション:
  --chars        文字数（空白含む／除く）だけを表示（他の絞り込みと併用可）
  --lines        行数だけを表示（他の絞り込みと併用可）
  --bytes        バイト数だけを表示（他の絞り込みと併用可）
  --words        単語数だけを表示（他の絞り込みと併用可）
  --nonempty     空行を除いた行数だけを表示（他の絞り込みと併用可）
  --sentences    文数だけを表示（他の絞り込みと併用可）
  --paragraphs   段落数だけを表示（他の絞り込みと併用可）
  --longest-line 最も長い行の文字数だけを表示（他の絞り込みと併用可。複数ファイルでは最大値）
  --shortest-line 最も短い行の文字数だけを表示（空行は対象外。他の絞り込みと併用可。複数ファイルでは最小値）
  --median-line  行の文字数の中央値だけを表示（空行は対象外。他の絞り込みと併用可。複数ファイルでは全行の中央値）
  --json         JSON形式（1対象につき1行）で表示
  --label <名前> 表示名（既定は「標準入力」やファイルパス）を指定した名前にする
  -h, --help     このヘルプを表示
  -v, --version  バージョンを表示
`;

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf-8");
}

export async function main(argv: string[]): Promise<number> {
  if (argv.includes("-h") || argv.includes("--help")) {
    process.stdout.write(HELP);
    return 0;
  }
  if (argv.includes("-v") || argv.includes("--version")) {
    process.stdout.write(`${getVersion()}\n`);
    return 0;
  }
  let label: string | undefined;
  let args: string[];
  try {
    ({ label, rest: args } = extractLabel(argv));
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
  const formatOptions = {
    chars: args.includes("--chars"),
    lines: args.includes("--lines"),
    bytes: args.includes("--bytes"),
    words: args.includes("--words"),
    nonempty: args.includes("--nonempty"),
    sentences: args.includes("--sentences"),
    paragraphs: args.includes("--paragraphs"),
    longestLine: args.includes("--longest-line"),
    shortestLine: args.includes("--shortest-line"),
    medianLine: args.includes("--median-line"),
  };
  const known = new Set(["--chars", "--lines", "--bytes", "--words", "--nonempty", "--sentences", "--paragraphs", "--longest-line", "--shortest-line", "--median-line", "--json"]);
  const json = args.includes("--json");
  const format = (name: string, counts: TextCounts, options: FormatCountsOptions): string =>
    json ? formatCountsJson(name, counts, options) : formatCounts(name, counts, options);
  const unknown = args.filter((a) => a.startsWith("-") && a !== "-" && !known.has(a));
  if (unknown.length > 0) {
    process.stderr.write(`不明なオプション: ${unknown.join(", ")}\n`);
    return 1;
  }
  const targets = args.filter((a) => a !== "-" && !known.has(a));
  try {
    assertLabelUsable(label, targets.length);
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
  if (targets.length === 0) {
    const text = await readStdin();
    process.stdout.write(format(label ?? "標準入力", countText(text), formatOptions) + "\n");
    return 0;
  }
  let failed = false;
  const counted: TextCounts[] = [];
  for (const target of targets) {
    try {
      const text = await readFile(target, "utf-8");
      const counts = countText(text);
      counted.push(counts);
      process.stdout.write(format(label ?? target, counts, formatOptions) + "\n");
    } catch (error) {
      failed = true;
      const message = error instanceof Error ? error.message : String(error);
      process.stderr.write(`${target}: ${message}\n`);
    }
  }
  if (targets.length >= 2 && counted.length > 0) {
    process.stdout.write(format("合計", sumCounts(counted), formatOptions) + "\n");
  }
  return failed ? 1 : 0;
}

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  },
);
