# AGENTS.md — 文字数カウンターCLI 開発ハーネス

このリポジトリで作業するエージェント（および人間）は、作業を始める前にこのファイルを読み、ここに書かれたルールに従うこと。タスク別の手順は `docs/skills/` にある。

## プロジェクト概要

- ファイルや標準入力から文字数（空白・改行含む／空白除く）・行数・単語数・UTF-8バイト数を数えるCLI。Web版 character-counter のCLI版
- TypeScript + Vitest。Webテンプレートは流用せず、Pagesも使わない
- 配布はGitHubから直接実行（`npx github:kitta81/character-counter-cli`）が既定。npm公開はしない（公開する場合は別途決定する）
- バージョン管理とCHANGELOG生成はrelease-please（既定の `GITHUB_TOKEN` 方式、シークレットなし）

主なコマンド: `npm test` / `npm run typecheck` / `npm run lint` / `npm run build`

## 仕様と設計

- 機能仕様の正は [docs/spec.md](docs/spec.md)。仕様が変わるPRでは同じPRで更新すること
- 文字数はUnicodeコードポイント単位。行数は空テキスト0行、末尾改行も1行として数える

## 作業の進め方

1. 作業はIssueから始める
2. mainから作業ブランチを切り、PRを作る。mainへ直接コミットしない
3. PRに `Closes #n` でIssueを紐付ける
4. CI全て成功・Gemini指摘の未resolveゼロ・テスト通過でマージする。条件を満たさないものはマージせず止まって報告する
5. マージ後はリリース／タグと、ビルド済みCLIのスモーク実行を確認する

## コミット規約

- 日本語Conventional Commits（例: `feat: 〇〇を追加する`）
- `Co-authored-by` は付けない

## テスト要件

- ロジック変更には単体テストを追加する。`npm ci` がnode_modulesなしで通ること（lockfile整合）を確認する

## レビュー対応の原則

- 指摘はコードで妥当性を検証してから直す。誤指摘は根拠付きで返信する。どちらもスレッドをresolveする
- 修正push後は再レビューも再確認する。レビュー未着は未着と言う

## タスク完了時の振り返り

- PR本文にKPT形式（Keep / Problem / Try）で書く。Tryは必ず1つ以上
