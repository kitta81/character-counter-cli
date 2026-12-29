import { describe, expect, it } from "vitest";
import { countText, formatCounts, formatCountsJson, sumCounts } from "./count.js";

describe("countText", () => {
  it("空テキストはすべて0", () => {
    expect(countText("")).toEqual({
      characters: 0,
      charactersWithoutWhitespace: 0,
      lines: 0,
      nonEmptyLines: 0,
      words: 0,
      sentences: 0,
      paragraphs: 0,
      longestLineCharacters: 0,
      shortestLineCharacters: 0,
      medianLineCharacters: 0,
      lineLengths: [],
      bytes: 0,
    });
  });

  it("日本語の文字数・行数・バイト数を数える", () => {
    // 「あいう」3文字×3バイト + 改行1バイト
    expect(countText("あいう\nえお")).toEqual({
      characters: 6,
      charactersWithoutWhitespace: 5,
      lines: 2,
      nonEmptyLines: 2,
      words: 2,
      sentences: 1,
      paragraphs: 1,
      longestLineCharacters: 3,
      shortestLineCharacters: 2,
      medianLineCharacters: 2.5,
      lineLengths: [3, 2],
      bytes: 16,
    });
  });

  it("サロゲートペアの絵文字は1文字として数える", () => {
    const counts = countText("😀a");
    expect(counts.characters).toBe(2);
    expect(counts.bytes).toBe(5);
  });

  it("空白・タブ・全角スペースを除いた文字数を数える", () => {
    expect(countText("a b\tc　d").charactersWithoutWhitespace).toBe(4);
  });

  it("末尾改行も1行として数える", () => {
    expect(countText("a\n").lines).toBe(2);
  });

  it("空白文字で区切られた単語数を数える", () => {
    expect(countText("hello world").words).toBe(2);
    expect(countText("  hello\tworld　again\nnext  ").words).toBe(4);
    expect(countText("あいう えお").words).toBe(2);
  });

  it("空白のみのテキストは0単語", () => {
    expect(countText("  \t\n　").words).toBe(0);
  });

  it("CRLFとCRも改行として数える", () => {
    expect(countText("a\r\nb\rc").lines).toBe(3);
  });
});

describe("formatCounts", () => {
  it("名前と各数値を表示する", () => {
    const out = formatCounts("sample.txt", countText("abc"));
    expect(out).toContain("sample.txt");
    expect(out).toContain("文字数: 3");
    expect(out).toContain("行数: 1");
    expect(out).toContain("行数（空行を除く）: 1");
    expect(out).toContain("単語数: 1");
    expect(out).toContain("バイト数: 3");
  });

  it("--chars 相当では文字数だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("ab cd\nef"), { chars: true });
    expect(out).toBe("sample.txt\n文字数: 8\n文字数（空白除く）: 6");
  });

  it("--lines 相当では行数だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("a\nb\nc"), { lines: true });
    expect(out).toBe("sample.txt\n行数: 3\n行数（空行を除く）: 3");
  });

  it("--chars と --lines の併用では両方を表示し単語数・バイト数は出さない", () => {
    const out = formatCounts("sample.txt", countText("a b\nc"), {
      chars: true,
      lines: true,
    });
    expect(out).toBe("sample.txt\n文字数: 5\n文字数（空白除く）: 3\n行数: 2\n行数（空行を除く）: 2");
  });

  it("--bytes 相当ではバイト数だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("あいう\nえお"), { bytes: true });
    expect(out).toBe("sample.txt\nバイト数: 16");
  });

  it("--chars と --bytes の併用では両方を表示し行数・単語数は出さない", () => {
    const out = formatCounts("sample.txt", countText("a b\nc"), {
      chars: true,
      bytes: true,
    });
    expect(out).toBe("sample.txt\n文字数: 5\n文字数（空白除く）: 3\nバイト数: 5");
  });
});

describe("sumCounts", () => {
  it("複数ファイル分の各項目を合計する", () => {
    expect(sumCounts([countText("あいう\nえお"), countText("ab cd")])).toEqual({
      characters: 11,
      charactersWithoutWhitespace: 9,
      lines: 3,
      nonEmptyLines: 3,
      words: 4,
      sentences: 2,
      paragraphs: 2,
      longestLineCharacters: 5,
      shortestLineCharacters: 2,
      medianLineCharacters: 3,
      lineLengths: [3, 2, 5],
      bytes: 21,
    });
  });

  it("空の配列はすべて0", () => {
    expect(sumCounts([])).toEqual({
      characters: 0,
      charactersWithoutWhitespace: 0,
      lines: 0,
      nonEmptyLines: 0,
      words: 0,
      sentences: 0,
      paragraphs: 0,
      longestLineCharacters: 0,
      shortestLineCharacters: 0,
      medianLineCharacters: 0,
      lineLengths: [],
      bytes: 0,
    });
  });
});

describe("countText 空行を除いた行数", () => {
  it("空行と空白だけの行を除いて数える", () => {
    const counts = countText("一行目\n\n   \n二行目\n");
    expect(counts.lines).toBe(5);
    expect(counts.nonEmptyLines).toBe(2);
  });

  it("末尾改行の空行を除き、空白だけのテキストは0", () => {
    expect(countText("a\n").nonEmptyLines).toBe(1);
    expect(countText("  \n　\n").nonEmptyLines).toBe(0);
    expect(countText("a\r\n\r\nb").nonEmptyLines).toBe(2);
  });
});

describe("formatCountsJson", () => {
  it("全項目をJSON文字列で返す", () => {
    const out = formatCountsJson("sample.txt", countText("あいう\nえお"));
    expect(JSON.parse(out)).toEqual({
      name: "sample.txt",
      characters: 6,
      charactersWithoutWhitespace: 5,
      lines: 2,
      nonEmptyLines: 2,
      words: 2,
      sentences: 1,
      paragraphs: 1,
      longestLineCharacters: 3,
      shortestLineCharacters: 2,
      medianLineCharacters: 2.5,
      bytes: 16,
    });
  });

  it("絞り込み指定時は指定項目のキーだけを含める", () => {
    expect(JSON.parse(formatCountsJson("sample.txt", countText("abc"), { bytes: true }))).toEqual({
      name: "sample.txt",
      bytes: 3,
    });
    expect(
      JSON.parse(formatCountsJson("sample.txt", countText("a b\nc"), { chars: true, lines: true })),
    ).toEqual({
      name: "sample.txt",
      characters: 5,
      charactersWithoutWhitespace: 3,
      lines: 2,
      nonEmptyLines: 2,
    });
  });
});

describe("formatCounts --words", () => {
  it("--words 相当では単語数だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("ab cd\nef"), { words: true });
    expect(out).toBe("sample.txt\n単語数: 3");
  });

  it("--chars と --words の併用では文字数と単語数を表示し行数・バイト数は出さない", () => {
    const out = formatCounts("sample.txt", countText("a b\nc"), { chars: true, words: true });
    expect(out).toBe("sample.txt\n文字数: 5\n文字数（空白除く）: 3\n単語数: 3");
  });

  it("--json と --words の併用では name と words だけを含める", () => {
    expect(JSON.parse(formatCountsJson("sample.txt", countText("a b c"), { words: true }))).toEqual({
      name: "sample.txt",
      words: 3,
    });
    expect(
      JSON.parse(formatCountsJson("sample.txt", countText("a b"), { lines: true, words: true })),
    ).toEqual({ name: "sample.txt", lines: 1, nonEmptyLines: 1, words: 2 });
  });
});

describe("formatCounts --nonempty", () => {
  it("--nonempty 相当では空行を除く行数だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("a\n\n  \nb"), { nonempty: true });
    expect(out).toBe("sample.txt\n行数（空行を除く）: 2");
  });

  it("--lines との併用では行数と空行を除く行数を重複なく表示する", () => {
    const out = formatCounts("sample.txt", countText("a\n\nb"), {
      lines: true,
      nonempty: true,
    });
    expect(out).toBe("sample.txt\n行数: 3\n行数（空行を除く）: 2");
  });

  it("--json との併用では name と nonEmptyLines だけを含める", () => {
    expect(
      JSON.parse(formatCountsJson("sample.txt", countText("a\n\nb"), { nonempty: true })),
    ).toEqual({ name: "sample.txt", nonEmptyLines: 2 });
    expect(
      JSON.parse(
        formatCountsJson("sample.txt", countText("a\n\nb"), { lines: true, nonempty: true }),
      ),
    ).toEqual({ name: "sample.txt", lines: 3, nonEmptyLines: 2 });
  });
});

describe("countText 文数", () => {
  it("文末記号で区切られた文を数える", () => {
    expect(countText("今日は晴れです。明日も晴れるでしょう。").sentences).toBe(2);
    expect(countText("Hello world. How are you? Fine!").sentences).toBe(3);
    expect(countText("本当ですか！？すごい！").sentences).toBe(2);
  });

  it("文末記号のない末尾の断片も1文として数える", () => {
    expect(countText("終わり。続き").sentences).toBe(2);
    expect(countText("文末記号なし").sentences).toBe(1);
  });

  it("空テキスト・空白のみは0文", () => {
    expect(countText("").sentences).toBe(0);
    expect(countText("  \n　").sentences).toBe(0);
  });

  it("閉じ括弧・引用符は文末に含めて数える", () => {
    expect(countText("彼は「行く。」と言った。").sentences).toBe(2);
  });

  it("小数点は文末として数えない", () => {
    expect(countText("円周率は3.14です。").sentences).toBe(1);
  });
});

describe("formatCounts --sentences", () => {
  it("--sentences 相当では文数だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("一文目。二文目。"), { sentences: true });
    expect(out).toBe("sample.txt\n文数: 2");
  });

  it("--json との併用では name と sentences だけを含める", () => {
    expect(
      JSON.parse(formatCountsJson("sample.txt", countText("一文目。二文目"), { sentences: true })),
    ).toEqual({ name: "sample.txt", sentences: 2 });
  });
});

describe("countText 段落数", () => {
  it("空行で区切られたまとまりを数える", () => {
    expect(countText("一行目\n二行目\n\n三行目\n   \n四行目").paragraphs).toBe(3);
    expect(countText("一段落だけ").paragraphs).toBe(1);
    expect(countText("a\r\n\r\nb\rc").paragraphs).toBe(2);
  });
  it("空テキスト・空白だけは0段落", () => {
    expect(countText("").paragraphs).toBe(0);
    expect(countText("  \n　\n").paragraphs).toBe(0);
  });
});

describe("formatCounts --paragraphs", () => {
  it("--paragraphs 相当では段落数だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("一\n\n二"), { paragraphs: true });
    expect(out).toBe("sample.txt\n段落数: 2");
  });
  it("--json との併用では name と paragraphs だけを含める", () => {
    expect(
      JSON.parse(formatCountsJson("sample.txt", countText("一\n\n二"), { paragraphs: true })),
    ).toEqual({ name: "sample.txt", paragraphs: 2 });
  });
});

describe("countText 最も長い行の文字数", () => {
  it("行ごとの文字数（空白含む・改行除く）の最大値を返す", () => {
    expect(countText("ab\nabcd\na").longestLineCharacters).toBe(4);
    expect(countText("a b\r\ncd\re").longestLineCharacters).toBe(3);
    expect(countText("😀😀\na").longestLineCharacters).toBe(2);
  });
  it("空テキスト・空行だけでは0", () => {
    expect(countText("").longestLineCharacters).toBe(0);
    expect(countText("\n\n").longestLineCharacters).toBe(0);
  });
  it("複数ファイル分は合計ではなく最大値になる", () => {
    expect(sumCounts([countText("abcd\na"), countText("ab\nabcdef")]).longestLineCharacters).toBe(6);
    expect(sumCounts([]).longestLineCharacters).toBe(0);
  });
});

describe("formatCounts --longest-line", () => {
  it("--longest-line 相当では最も長い行の文字数だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("ab\nabcd"), { longestLine: true });
    expect(out).toBe("sample.txt\n最も長い行の文字数: 4");
  });
  it("--json との併用では name と longestLineCharacters だけを含める", () => {
    expect(
      JSON.parse(formatCountsJson("sample.txt", countText("ab\nabcd"), { longestLine: true })),
    ).toEqual({ name: "sample.txt", longestLineCharacters: 4 });
  });
});

describe("countText 最も短い行の文字数", () => {
  it("空行を除いた行ごとの文字数（空白含む・改行除く）の最小値を返す", () => {
    expect(countText("abcd\nab\nabcdef").shortestLineCharacters).toBe(2);
    expect(countText("a b\r\ncd\re").shortestLineCharacters).toBe(1);
    expect(countText("😀😀\na").shortestLineCharacters).toBe(1);
    // 空白だけの行はその長さで数える
    expect(countText("abcd\n  \nabc").shortestLineCharacters).toBe(2);
  });
  it("末尾改行の空行は対象外で、空テキスト・空行だけでは0", () => {
    expect(countText("abcd\n").shortestLineCharacters).toBe(4);
    expect(countText("").shortestLineCharacters).toBe(0);
    expect(countText("\n\n").shortestLineCharacters).toBe(0);
  });
  it("複数ファイル分は合計ではなく最小値になり、空行だけのファイルは対象外", () => {
    expect(sumCounts([countText("abcd\nab"), countText("abcdef\nabc")]).shortestLineCharacters).toBe(2);
    expect(sumCounts([countText("\n\n"), countText("abcd\nab")]).shortestLineCharacters).toBe(2);
    expect(sumCounts([countText(""), countText("\n")]).shortestLineCharacters).toBe(0);
    expect(sumCounts([]).shortestLineCharacters).toBe(0);
  });
});

describe("formatCounts --shortest-line", () => {
  it("--shortest-line 相当では最も短い行の文字数だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("abcd\nab"), { shortestLine: true });
    expect(out).toBe("sample.txt\n最も短い行の文字数: 2");
  });
  it("--json との併用では name と shortestLineCharacters だけを含める", () => {
    expect(
      JSON.parse(formatCountsJson("sample.txt", countText("abcd\nab"), { shortestLine: true })),
    ).toEqual({ name: "sample.txt", shortestLineCharacters: 2 });
  });
});

describe("countText 行の中央値（--median-line）", () => {
  it("奇数行では中央の行の長さ、空行は対象外", () => {
    expect(countText("abcd\nab\nabcdef").medianLineCharacters).toBe(4);
    expect(countText("abcd\n\nab\n\nabcdef\n").medianLineCharacters).toBe(4);
    expect(countText("😀😀\na\nabc").medianLineCharacters).toBe(2);
  });
  it("偶数行では中央2値の平均（.5 になりうる）", () => {
    expect(countText("ab\nabcd").medianLineCharacters).toBe(3);
    expect(countText("a\nabcd").medianLineCharacters).toBe(2.5);
  });
  it("空テキスト・空行だけでは0", () => {
    expect(countText("").medianLineCharacters).toBe(0);
    expect(countText("\n\n").medianLineCharacters).toBe(0);
  });
  it("複数ファイルの合計は全行を通じた中央値（中央値の中央値ではない）", () => {
    // 全行 [1, 100, 2, 3] の中央値は 2.5。各ファイル中央値 [50.5, 2.5] の中央値 26.5 ではない
    expect(sumCounts([countText("a\n" + "x".repeat(100)), countText("ab\nabc")]).medianLineCharacters).toBe(2.5);
    expect(sumCounts([]).medianLineCharacters).toBe(0);
  });
});

describe("formatCounts --median-line", () => {
  it("--median-line 相当では中央値だけを表示する", () => {
    const out = formatCounts("sample.txt", countText("abcd\nab\nabcdef"), { medianLine: true });
    expect(out).toBe("sample.txt\n行の文字数の中央値: 4");
  });
  it("--json との併用では name と medianLineCharacters だけを含める", () => {
    expect(
      JSON.parse(formatCountsJson("sample.txt", countText("abcd\nab\nabcdef"), { medianLine: true })),
    ).toEqual({ name: "sample.txt", medianLineCharacters: 4 });
  });
});
