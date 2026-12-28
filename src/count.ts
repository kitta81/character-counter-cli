export interface TextCounts {
  /** Unicodeコードポイント単位の文字数（空白・改行含む） */
  characters: number;
  /** 空白文字を除いた文字数 */
  charactersWithoutWhitespace: number;
  /** 行数（空テキストは0、末尾改行も1行として数える） */
  lines: number;
  /** 空行（空白だけの行を含む）を除いた行数 */
  nonEmptyLines: number;
  /** 単語数（空白文字で区切られた非空のまとまりの数） */
  words: number;
  /** UTF-8バイト数 */
  bytes: number;
}

export function countText(text: string): TextCounts {
  const characters = [...text].length;
  const charactersWithoutWhitespace = [...text.replace(/\s/gu, "")].length;
  const lineList = text === "" ? [] : text.split(/\r\n|\r|\n/);
  const lines = lineList.length;
  const nonEmptyLines = lineList.filter((line) => /\S/.test(line)).length;
  const words = text.match(/\S+/gu)?.length ?? 0;
  const bytes = new TextEncoder().encode(text).length;
  return { characters, charactersWithoutWhitespace, lines, nonEmptyLines, words, bytes };
}

export interface FormatCountsOptions {
  /** 文字数（空白含む／除く）だけを表示する。lines / bytes / words / nonempty と併用可 */
  chars?: boolean;
  /** 行数だけを表示する。chars / bytes / words / nonempty と併用可 */
  lines?: boolean;
  /** バイト数だけを表示する。chars / lines / words / nonempty と併用可 */
  bytes?: boolean;
  /** 単語数だけを表示する。chars / lines / bytes / nonempty と併用可 */
  words?: boolean;
  /** 空行を除いた行数だけを表示する。chars / lines / bytes / words と併用可 */
  nonempty?: boolean;
}

/**
 * 集計結果を1行のJSON文字列にする（--json 用）。
 * chars / lines / bytes / words / nonempty の絞り込み指定時は、指定項目のキーだけを含める。
 */
export function formatCountsJson(
  name: string,
  counts: TextCounts,
  options: FormatCountsOptions = {},
): string {
  const filtered =
    options.chars === true ||
    options.lines === true ||
    options.bytes === true ||
    options.words === true ||
    options.nonempty === true;
  const result: Record<string, string | number> = { name };
  if (!filtered || options.chars) {
    result.characters = counts.characters;
    result.charactersWithoutWhitespace = counts.charactersWithoutWhitespace;
  }
  if (!filtered || options.lines) {
    result.lines = counts.lines;
  }
  if (!filtered || options.lines || options.nonempty) {
    result.nonEmptyLines = counts.nonEmptyLines;
  }
  if (!filtered || options.words) {
    result.words = counts.words;
  }
  if (!filtered || options.bytes) {
    result.bytes = counts.bytes;
  }
  return JSON.stringify(result);
}

export function formatCounts(
  name: string,
  counts: TextCounts,
  options: FormatCountsOptions = {},
): string {
  const filtered =
    options.chars === true ||
    options.lines === true ||
    options.bytes === true ||
    options.words === true ||
    options.nonempty === true;
  const rows = [name];
  if (!filtered || options.chars) {
    rows.push(`文字数: ${counts.characters}`);
    rows.push(`文字数（空白除く）: ${counts.charactersWithoutWhitespace}`);
  }
  if (!filtered || options.lines) {
    rows.push(`行数: ${counts.lines}`);
  }
  if (!filtered || options.lines || options.nonempty) {
    rows.push(`行数（空行を除く）: ${counts.nonEmptyLines}`);
  }
  if (!filtered || options.words) {
    rows.push(`単語数: ${counts.words}`);
  }
  if (!filtered || options.bytes) {
    rows.push(`バイト数: ${counts.bytes}`);
  }
  return rows.join("\n");
}

/** 複数ファイル分の集計を項目ごとに合計する（空の配列はすべて0）。 */
export function sumCounts(list: TextCounts[]): TextCounts {
  return list.reduce<TextCounts>(
    (total, counts) => ({
      characters: total.characters + counts.characters,
      charactersWithoutWhitespace:
        total.charactersWithoutWhitespace + counts.charactersWithoutWhitespace,
      lines: total.lines + counts.lines,
      nonEmptyLines: total.nonEmptyLines + counts.nonEmptyLines,
      words: total.words + counts.words,
      bytes: total.bytes + counts.bytes,
    }),
    { characters: 0, charactersWithoutWhitespace: 0, lines: 0, nonEmptyLines: 0, words: 0, bytes: 0 },
  );
}
