# Pokémon Unbound 日本語化パッチ（0.8）

**Pokémon Unbound** の漢字混じり日本語化パッチ（バージョン **0.8**／2026-12-10）です。  
本文はすべて横書き（左から右へ読み進める）の漢字混じり日本語で収録しています。  
※本リポジトリではパッチファイル（`.bps`）と Web パッチャーのみを配布しています。ゲーム ROM 本体は含まれていません。

## 当て先 ROM（必須）

本パッチは **英語版 Pokémon Unbound（32MB）** の ROM 専用です。無印ファイアレッド等の別 ROM には適用できません。**日本語版ファイアレッドのROMには当てられません。**

| 項目 | 値 |
| --- | --- |
| ファイルサイズ | 33,554,432 バイト（32 MiB） |
| MD5 | `9cad8e771940e7f7094d13911552cef0` |
| SHA-256 | `7aa25bbf568f7cfcf6ee1cf2e9e6ff637350b3d0705c2375cabb6baa7d9739f7` |
| CRC32 | `4b3d4957` |

### 適用までの 3 ステップ

1. **英語版『ポケットモンスター ファイアレッド』（16MB）** の ROM を用意します（日本語版ファイアレッドは非対応）。
2. 公式スレッド（[PokéCommunity](https://www.pokecommunity.com/showthread.php?t=382178)）の **公式 Pokémon Unbound パッチ** を適用し、**英語版 Pokémon Unbound（32MB）** の ROM を作成します。
3. 作成した英語版 Pokémon Unbound（32MB）に対して、**本パッチ（0.8）** を適用します。

## パッチの当て方

### 1. Web パッチャーを使う（おすすめ）

ブラウザ上で完結します（ROM ファイルはブラウザ内で処理され、外部へアップロードされません）。

- **Web パッチャー**：https://wtdforiphone8-arch.github.io/pokemon-unbound-ja/

1. 上記ページを開き、手元の英語版 Pokémon Unbound（32MB）の `.gba` ファイルを選択します。
2. 「日本語パッチを適用して保存する」を押すと、`unbound-ja.gba` がダウンロードされます。
3. iPhone をご使用の場合、ダウンロードしたファイル名が `.gba.txt` になったときは「ファイル」アプリで `.txt` を消して `.gba` にしてください。

### 2. 手動でパッチを当てる場合

[Releases](https://github.com/wtdforiphone8-arch/pokemon-unbound-ja/releases) から `unbound-ja-0.8.bps` をダウンロードし、BPS 形式に対応したパッチツールで英語版 Pokémon Unbound（32MB）に適用してください。

- **Windows / Linux**：[Floating IPS (Flips)](https://github.com/Alcaro/Flips)
- **macOS**：[MultiPatch](https://projects.sappharad.com/multipatch/)
- **Android**：UniPatcher 等の BPS 対応パッチャー

## 0.8 の主な変更点（2026-12-10）

- **テキスト改行構造の大規模修正（合計 5,569 件＋冒頭名称修正 3 件）**
  - 統合 A+B（夜間チェーン）：1,440 件（改行構造修正 1,437 件［Batch-1: 115 件／Batch-2: 1,322 件］＋冒頭用語・名称修正 3 件〔「タイプ：ヌル」「かがくへんかガス」「さみしがり」〕）
  - 統合 C（Batch-3 改行構造修正）：4,132 件
- **描画崩れの修正（実機確認済み）**
  - アイテム入手メッセージの上書き崩れを修正
  - バッグ（キューブ）選択メッセージの右端切れを修正
  - ミッション開始バナー／目的文の上書き崩れを修正
  - 自宅キッチンテキストの上書き崩れを修正
- **タイトル画面の修復**
  - タイトル画面背景グラフィックの 4 バイト破損を復元（破損前の基準画面とピクセル完全一致を確認）

## 既知の未対応（0.8 時点）

- **タイプアイコン**は英語画像のままです
- **かんたん会話（イージーチャット）**は英語のままです
- 改行レイアウト調整のうち、既存校正との整合確認のため保留としているエントリが一部残っています

## 誤字・不具合の報告

誤字・表示崩れ・進行上の不具合などを見つけた場合は、以下の Issues へご報告ください。

- **報告先（GitHub Issues）**：https://github.com/wtdforiphone8-arch/pokemon-unbound-ja/issues

## 版の履歴

- **0.8（2026-12-10）**：改善リリース。テキスト改行構造の修正（統合 A+B 1,440 件［うち改行構造 1,437 件・名称修正 3 件］＋Batch-3 4,132 件）、アイテム入手／バッグ選択／ミッション開始バナー／キッチン画面の描画崩れ修正、タイトル画面背景グラフィックの修復を収録。
- **0.7（先行版・2026-12-09）**：初回先行公開。漢字混じり日本語テキスト・日本語名前入力キーボード・図鑑五十音順ソート・先行校正一式を収録（パッチファイル：`unbound-ja-0.7.bps`）。

## ライセンス表記

Web パッチャーの BPS 適用処理には Marc Robledo 氏の [RomPatcher.js](https://github.com/marcrobledo/RomPatcher.js)（MIT License）を使用しています。ライセンス本文は [`lib/rom-patcher-js/LICENSE`](./lib/rom-patcher-js/LICENSE) に同梱しています。
