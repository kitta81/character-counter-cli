import { describe, expect, it } from "vitest";
import { extractLabel } from "./args.js";

describe("extractLabel", () => {
  it("--label がなければラベルなしで引数をそのまま返す", () => {
    expect(extractLabel(["a.txt", "--chars"])).toEqual({
      label: undefined,
      rest: ["a.txt", "--chars"],
    });
  });

  it("--label の値を取り出し、残りの引数から除く", () => {
    expect(extractLabel(["--label", "メモ", "a.txt"])).toEqual({
      label: "メモ",
      rest: ["a.txt"],
    });
    expect(extractLabel(["a.txt", "--label", "メモ", "--json"])).toEqual({
      label: "メモ",
      rest: ["a.txt", "--json"],
    });
  });

  it("値がない場合はエラー", () => {
    expect(() => extractLabel(["--label"])).toThrow(/--label には表示名が必要/);
  });

  it("値がオプションで始まる場合はエラー", () => {
    expect(() => extractLabel(["--label", "--json"])).toThrow(/--label には表示名が必要/);
  });

  it("空文字の値はエラー", () => {
    expect(() => extractLabel(["--label", ""])).toThrow(/--label には表示名が必要/);
  });

  it("--label を2回指定した場合はエラー", () => {
    expect(() => extractLabel(["--label", "a", "--label", "b"])).toThrow(
      /--label は1回だけ指定できます/,
    );
  });
});
