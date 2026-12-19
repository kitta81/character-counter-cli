export interface TextCounts {
  /** Unicodeコードポイント単位の文字数（空白・改行含む） */
  characters: number;
  /** 空白文字を除いた文字数 */
  charactersWithoutWhitespace: number;
  /** 行数（空テキストは0、末尾改行も1行として数える） */
  lines: number;
  /** UTF-8バイト数 */
  bytes: number;
}

export function countText(text: string): TextCounts {
  const characters = [...text].length;
  const charactersWithoutWhitespace = [...text.replace(/\s/gu, "")].length;
  const lines = text === "" ? 0 : text.split(/\r\n|\r|\n/).length;
  const bytes = new TextEncoder().encode(text).length;
  return { characters, charactersWithoutWhitespace, lines, bytes };
}

export function formatCounts(name: string, counts: TextCounts): string {
  return [
    name,
    `文字数: ${counts.characters}`,
    `文字数（空白除く）: ${counts.charactersWithoutWhitespace}`,
    `行数: ${counts.lines}`,
    `バイト数: ${counts.bytes}`,
  ].join("\n");
}
