# Pokémon Unbound 日本語化パッチ（先行版 0.7）

**Pokémon Unbound** の漢字混じり日本語化パッチ（先行版 0.7）です。  
※本リポジトリではパッチファイル（`.bps`）と Web パッチャーのみを配布しています。ゲーム ROM 本体は含まれていません。

## 当て先 ROM（必須）

本パッチは **英語版 Pokémon Unbound（32MB）** の ROM 専用です。無印ファイアレッド等の別 ROM には適用できません。 日本語版ファイアレッドのROMには当てられません。

| 項目 | 値 |
| --- | --- |
| ファイルサイズ | 33,554,432 バイト（32 MiB） |
| MD5 | `9cad8e771940e7f7094d13911552cef0` |
| SHA-256 | `7aa25bbf568f7cfcf6ee1cf2e9e6ff637350b3d0705c2375cabb6baa7d9739f7` |
| CRC32 | `4b3d4957` |

## パッチの当て方

### 1. Web パッチャーを使う（おすすめ）

ブラウザ上で完結します（ROM ファイルはブラウザ内で処理され、外部へアップロードされません）。

- **Web パッチャー**：https://wtdforiphone8-arch.github.io/pokemon-unbound-ja/

1. 上記ページを開き、手元の英語版 Pokémon Unbound（32MB）の `.gba` ファイルを選択します。
2. 「日本語パッチを適用して保存する」を押すと、`unbound-ja.gba` がダウンロードされます。
3. iPhone をご使用の場合、ダウンロードしたファイル名が `.gba.txt` になったときは「ファイル」アプリで `.txt` を消して `.gba` にしてください。

### 2. 手動でパッチを当てる場合

[Releases](https://github.com/wtdforiphone8-arch/pokemon-unbound-ja/releases) から `unbound-ja-0.7.bps` をダウンロードし、BPS 形式に対応したパッチツールで英語版 Pokémon Unbound（32MB）に適用してください。

- **Windows / Linux**：[Floating IPS (Flips)](https://github.com/Alcaro/Flips)
- **macOS**：[MultiPatch](https://projects.sappharad.com/multipatch/)
- **Android**：UniPatcher 等の BPS 対応パッチャー

## 既知の未対応（先行版 0.7）

- **タイプアイコン**は英語のままです
- **かんたん会話（イージーチャット）**は英語のままです
- 未適用の小修正が数件残っています（次版 **0.8** で対応予定です）

## 誤字・不具合の報告

誤字・表示崩れ・進行上の不具合などを見つけた場合は、以下の Issues へご報告ください。

- **報告先（GitHub Issues）**：https://github.com/wtdforiphone8-arch/pokemon-unbound-ja/issues

## 版の履歴

- **0.7（先行版）**：初回先行公開。漢字混じり日本語テキスト・日本語名前入力キーボード・図鑑五十音順ソート・先行校正一式を収録。

## ライセンス表記

Web パッチャーの BPS 適用処理には Marc Robledo 氏の [RomPatcher.js](https://github.com/marcrobledo/RomPatcher.js)（MIT License）を使用しています。ライセンス本文は [`lib/rom-patcher-js/LICENSE`](./lib/rom-patcher-js/LICENSE) に同梱しています。
