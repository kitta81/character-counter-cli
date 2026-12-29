# 文字数カウンターCLI

ファイルや標準入力から、文字数（空白・改行含む／空白除く）・行数・単語数・文数・段落数・最も長い行／最も短い行の文字数・行の文字数の中央値・UTF-8バイト数を数えるCLIツールです。単語数は空白文字で区切られたまとまりの数です。Web版 [character-counter](https://kitta81.github.io/character-counter/) のCLI版です。

文字数はUnicodeコードポイント単位で数えます（サロゲートペアの絵文字は1文字）。

## 使い方

GitHubから直接実行できます（npmへの公開はしていません）。

```bash
# ファイルを数える
npx github:kitta81/character-counter-cli sample.txt

# 複数ファイル（最後に合計も表示）
npx github:kitta81/character-counter-cli a.txt b.txt

# 標準入力
cat sample.txt | npx github:kitta81/character-counter-cli
```

出力例:

```text
sample.txt
文字数: 6
文字数（空白除く）: 5
行数: 2
行数（空行を除く）: 2
単語数: 2
文数: 1
段落数: 1
最も長い行の文字数: 3
最も短い行の文字数: 2
行の文字数の中央値: 2.5
バイト数: 16
```

オプション: `--chars`（文字数だけ）、`--lines`（行数だけ）、`--bytes`（バイト数だけ）、`--words`（単語数だけ）、`--nonempty`（空行を除いた行数だけ）、`--sentences`（文数だけ）、`--paragraphs`（段落数だけ）、`--longest-line`（最も長い行の文字数だけ。複数ファイルでは最大値）、`--shortest-line`（最も短い行の文字数だけ。空行は対象外。複数ファイルでは最小値）、`--median-line`（行の文字数の中央値だけ。空行は対象外。複数ファイルでは全行の中央値。いずれも併用可）、`--json`（JSON形式で1対象につき1行表示。絞り込みと併用可）、`--label <名前>`（表示名を指定した名前にする）、`-h` / `--help`、`-v` / `--version`

## 開発

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
printf 'あいう\nえお' | node dist/cli.js
```

バージョン管理とCHANGELOG生成はrelease-please（既定の `GITHUB_TOKEN` 方式）で行います。
