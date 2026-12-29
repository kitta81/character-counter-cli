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
  /** 文数（文末記号で区切られた文の数。文末記号のない末尾の断片も1文） */
  sentences: number;
  /** 段落数（空行で区切られた、空でないまとまりの数） */
  paragraphs: number;
  /** 最も長い行の文字数（空白含む・改行除く。複数ファイルでは最大値） */
  longestLineCharacters: number;
  /** 最も短い行の文字数（空白含む・改行除く。空行は対象外、空行だけなら0。複数ファイルでは最小値） */
  shortestLineCharacters: number;
  /** 行の文字数の中央値（空行は対象外、空行だけなら0。偶数個は中央2値の平均。複数ファイルでは全行を通じた中央値） */
  medianLineCharacters: number;
  /** 空行を除いた各行の文字数（複数ファイルの中央値を正確に求めるために保持する） */
  lineLengths: number[];
  /** UTF-8バイト数 */
  bytes: number;
}

const SENTENCE_END = new Set(["。", "．", ".", "!", "?", "！", "？"]);
const SENTENCE_CLOSER = new Set(["」", "』", "）", ")", "】", '"', "'"]);

/**
 * 文数を数える。文末記号の連続と直後の閉じ括弧・引用符をまとめて1文の終わりとし、
 * 文末記号のない末尾の断片は空白以外の文字があれば1文として数える。
 * 数字に挟まれた `.`（小数点）は文末として数えない。略語のピリオドは区切りとして数える。
 */
export function countSentences(text: string): number {
  const chars = [...text];
  let sentences = 0;
  let hasContent = false;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const isDecimalPoint =
      ch === "." && /\d/.test(chars[i - 1] ?? "") && /\d/.test(chars[i + 1] ?? "");
    if (SENTENCE_END.has(ch) && !isDecimalPoint) {
      // 文末記号の連続と閉じ括弧・引用符を読み飛ばして1文として数える
      while (i + 1 < chars.length && (SENTENCE_END.has(chars[i + 1]) || SENTENCE_CLOSER.has(chars[i + 1]))) {
        i++;
      }
      sentences++;
      hasContent = false;
    } else if (/\S/.test(ch)) {
      hasContent = true;
    }
  }
  return hasContent ? sentences + 1 : sentences;
}

export function countText(text: string): TextCounts {
  const characters = [...text].length;
  const charactersWithoutWhitespace = [...text.replace(/\s/gu, "")].length;
  const lineList = text === "" ? [] : text.split(/\r\n|\r|\n/);
  const lines = lineList.length;
  const nonEmptyLines = lineList.filter((line) => /\S/.test(line)).length;
  const words = text.match(/\S+/gu)?.length ?? 0;
  const sentences = countSentences(text);
  const paragraphs =
    text.trim() === ""
      ? 0
      : text
          .split(/(?:\r\n|\r|\n)[ \t\u3000]*(?:\r\n|\r|\n)/)
          .filter((block) => block.trim() !== "").length;
  // 最長・最短を1回の走査で求める。空行（末尾改行で生じる行を含む）は
  // 最短行の対象外とし、空行だけなら0。巨大ファイルでも引数展開で落ちないよう reduce を使う
  const { longestLineCharacters, shortestLineCharacters } = lineList.reduce(
    (acc, line) => {
      const len = [...line].length;
      return {
        longestLineCharacters: Math.max(acc.longestLineCharacters, len),
        shortestLineCharacters:
          len === 0
            ? acc.shortestLineCharacters
            : acc.shortestLineCharacters === 0
              ? len
              : Math.min(acc.shortestLineCharacters, len),
      };
    },
    { longestLineCharacters: 0, shortestLineCharacters: 0 },
  );
  const lineLengths = lineList.map((line) => [...line].length).filter((len) => len > 0);
  const medianLineCharacters = medianOf(lineLengths);
  const bytes = new TextEncoder().encode(text).length;
  return { characters, charactersWithoutWhitespace, lines, nonEmptyLines, words, sentences, paragraphs, longestLineCharacters, shortestLineCharacters, medianLineCharacters, lineLengths, bytes };
}

/** 空行を除いた行の長さの中央値。空なら0、偶数個は中央2値の平均（.5 になりうる）。 */
export function medianOf(lengths: number[]): number {
  if (lengths.length === 0) return 0;
  const sorted = [...lengths].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export interface FormatCountsOptions {
  /** 文字数（空白含む／除く）だけを表示する。lines / bytes / words / nonempty / sentences と併用可 */
  chars?: boolean;
  /** 行数だけを表示する。chars / bytes / words / nonempty / sentences と併用可 */
  lines?: boolean;
  /** バイト数だけを表示する。chars / lines / words / nonempty / sentences と併用可 */
  bytes?: boolean;
  /** 単語数だけを表示する。chars / lines / bytes / nonempty / sentences と併用可 */
  words?: boolean;
  /** 空行を除いた行数だけを表示する。chars / lines / bytes / words / sentences と併用可 */
  nonempty?: boolean;
  /** 文数だけを表示する。chars / lines / bytes / words / nonempty と併用可 */
  sentences?: boolean;
  /** 段落数だけを表示する。他の絞り込みと併用可 */
  paragraphs?: boolean;
  /** 最も長い行の文字数だけを表示する。他の絞り込みと併用可 */
  longestLine?: boolean;
  /** 最も短い行の文字数だけを表示する。他の絞り込みと併用可 */
  shortestLine?: boolean;
  /** 行の文字数の中央値だけを表示する。他の絞り込みと併用可 */
  medianLine?: boolean;
}

/**
 * 集計結果を1行のJSON文字列にする（--json 用）。
 * 絞り込み指定時は、指定項目のキーだけを含める。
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
    options.nonempty === true ||
    options.sentences === true ||
    options.paragraphs === true ||
    options.longestLine === true ||
    options.shortestLine === true ||
    options.medianLine === true;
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
  if (!filtered || options.sentences) {
    result.sentences = counts.sentences;
  }
  if (!filtered || options.paragraphs) {
    result.paragraphs = counts.paragraphs;
  }
  if (!filtered || options.longestLine) {
    result.longestLineCharacters = counts.longestLineCharacters;
  }
  if (!filtered || options.shortestLine) {
    result.shortestLineCharacters = counts.shortestLineCharacters;
  }
  if (!filtered || options.medianLine) {
    result.medianLineCharacters = counts.medianLineCharacters;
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
    options.nonempty === true ||
    options.sentences === true ||
    options.paragraphs === true ||
    options.longestLine === true ||
    options.shortestLine === true ||
    options.medianLine === true;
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
  if (!filtered || options.sentences) {
    rows.push(`文数: ${counts.sentences}`);
  }
  if (!filtered || options.paragraphs) {
    rows.push(`段落数: ${counts.paragraphs}`);
  }
  if (!filtered || options.longestLine) {
    rows.push(`最も長い行の文字数: ${counts.longestLineCharacters}`);
  }
  if (!filtered || options.shortestLine) {
    rows.push(`最も短い行の文字数: ${counts.shortestLineCharacters}`);
  }
  if (!filtered || options.medianLine) {
    rows.push(`行の文字数の中央値: ${counts.medianLineCharacters}`);
  }
  if (!filtered || options.bytes) {
    rows.push(`バイト数: ${counts.bytes}`);
  }
  return rows.join("\n");
}

/** 複数ファイル分の集計を項目ごとに合計する（最も長い行は最大値、最も短い行は空行だけのファイルを除いた最小値、中央値は全行を通じた中央値。空の配列はすべて0）。 */
export function sumCounts(list: TextCounts[]): TextCounts {
  return list.reduce<TextCounts>(
    (total, counts) => ({
      characters: total.characters + counts.characters,
      charactersWithoutWhitespace:
        total.charactersWithoutWhitespace + counts.charactersWithoutWhitespace,
      lines: total.lines + counts.lines,
      nonEmptyLines: total.nonEmptyLines + counts.nonEmptyLines,
      words: total.words + counts.words,
      sentences: total.sentences + counts.sentences,
      paragraphs: total.paragraphs + counts.paragraphs,
      // 最も長い行は合計ではなく最大値
      longestLineCharacters: Math.max(total.longestLineCharacters, counts.longestLineCharacters),
      // 最も短い行は合計ではなく最小値。0（空行だけ）は対象外にし、全て0なら0のまま
      shortestLineCharacters:
        total.shortestLineCharacters === 0 || counts.shortestLineCharacters === 0
          ? Math.max(total.shortestLineCharacters, counts.shortestLineCharacters)
          : Math.min(total.shortestLineCharacters, counts.shortestLineCharacters),
      // 中央値は各ファイルの中央値からは求められないため、全行の長さから再計算する
      medianLineCharacters: medianOf([...total.lineLengths, ...counts.lineLengths]),
      lineLengths: [...total.lineLengths, ...counts.lineLengths],
      bytes: total.bytes + counts.bytes,
    }),
    { characters: 0, charactersWithoutWhitespace: 0, lines: 0, nonEmptyLines: 0, words: 0, sentences: 0, paragraphs: 0, longestLineCharacters: 0, shortestLineCharacters: 0, medianLineCharacters: 0, lineLengths: [], bytes: 0 },
  );
}
