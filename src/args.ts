/** `--label <表示名>` を引数列から取り出す。値なし・複数指定はエラー。 */
export function extractLabel(argv: string[]): { label: string | undefined; rest: string[] } {
  let label: string | undefined;
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] !== "--label") {
      rest.push(argv[i]);
      continue;
    }
    if (label !== undefined) {
      throw new Error("--label は1回だけ指定できます");
    }
    const value = argv[++i];
    if (value === undefined || value === "" || value.startsWith("-")) {
      throw new Error("--label には表示名が必要です（例: --label メモ）");
    }
    label = value;
  }
  return { label, rest };
}
