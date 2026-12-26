# Macで第4版を使う

この手順はMacの操作担当者向けです。**Windows x64で導入・推論まで実測済み。Macでの実行、速度、表示は未確認**です。独自コードは[MITライセンス](../LICENSE)です。導入前に[第三者モデルの利用条件](../THIRD_PARTY_NOTICES.md)を確認し、使用許可のある写真で動作を試してください。

## 1　入手方法を1つ選ぶ

| 入口 | 何が入っているか | 初回に必要な通信 |
| --- | --- | --- |
| [GitHubリポジトリ](https://github.com/Routemahiro/local-portrait-restore) | ソース、モデル取得処理、依存関係、文書、テスト | GitHub、npm、モデル配布元 |
| `local-portrait-restore-0.4.0-mac.zip` | 別途手渡す場合のみ。ソースと検証済みのONNXモデル3点。GitHubの配布対象外 | npm。モデルを再取得する必要はない |

**GitHubから取得する場合**　ターミナルで次を実行します。GitHubの「Download ZIP」を使う場合もモデルは別途自動取得されます。作業版を固定する場合は対象のコミットを指定します。

```sh
mkdir -p "$HOME/Tools"
cd "$HOME/Tools"
git clone https://github.com/Routemahiro/local-portrait-restore.git
cd local-portrait-restore
```

**同梱ZIPの場合**　手渡されたファイルのSHA-256を、引き継ぎ票または別添の `.sha256` と照合します。ダウンロードフォルダに両方ある場合の例です。

```sh
cd "$HOME/Downloads"
shasum -a 256 -c local-portrait-restore-0.4.0-mac.zip.sha256
```

`OK` を確認してから、FinderでZIPをダブルクリック。展開した `local-portrait-restore` を書き込み可能な場所に移します。ターミナルで `cd ` と半角スペースを入力し、展開したフォルダをドラッグしてReturnを押すと、そのフォルダへ移動できます。以前の作業フォルダに上書き展開しないでください。

## 2　Macで依存関係を準備する

[Node.js](https://nodejs.org/) の22系を推奨します。Windows検証時はNode.js 22.22.0、npm 10.9.0。写真補正用のPython環境、GPU、Photoshop、Topaz、APIキーは不要です。Windowsの `node_modules` や認証情報は移しません。

```sh
pwd
ls package.json package-lock.json restore.cjs
uname -m
node -p "process.platform + ' ' + process.arch + ' ' + process.version"
npm --version
curl --version
npm ci --ignore-scripts --no-audit --no-fund
npm run setup
npm test
```

- Apple Siliconなら `arm64` と `darwin arm64`、Intelなら `x86_64` と `darwin x64` が対応します。Apple Siliconでx64と出る場合は、ネイティブ版のターミナルとNode.jsを揃えてから依存関係を入れ直します。
- `npm ci` は作業フォルダ内の依存パッケージを作り直します。`package-lock.json` とMacに合うバイナリを使い、追加のインストールスクリプトは実行しません。optional依存は省略しません。
- `npm run setup` は未配置のモデルだけを取得し、SHA-256を照合して `input/` と `output/` を準備します。取得するモデルは合計約427MBです。既存ファイルの不一致時には上書きしません。
- `npm test` は3件の「照合OK」に続き、合成した一様な灰色のデータで、画像の読込、顔なしの判定、座標の往復、通常と反転の推論、部位分類を検査します。「動作確認OK darwin/…」が目印です。このテストだけでは実写の見え方は評価できません。

## 3　写真を処理する

プロジェクト直下で `node restore.cjs ` と半角スペースまで入力し、写真をドラッグしてReturn。例は次のとおりです。

```sh
node restore.cjs "$HOME/Pictures/portrait.jpg"
open output
```

複数のパスを続けて渡せます。写真を `input/` 直下に集めた場合は次の方法でも処理できます。

```sh
npm run restore
open output
```

フォルダ指定なしの一括処理はサブフォルダ・隠しファイル・対象拡張子以外を読みません。実行するたびに対象を全件処理します。処理済みの原画は保管場所へ移すか、個別のパスを指定してください。

## 4　初回に合格を確認する

- [ ] `npm test` が成功した。Macの機種、macOS、Node.jsの版とアーキテクチャを記録した。
- [ ] 使用許可のある1人の写真で `_顔補正.png` が開ける。縦位置、色、元寸法、表情を確認した。
- [ ] 顔の検出高315px未満かつ1,200万画素以下の写真で `_顔補正_2x.png` が出た。原寸版と同じ掲載サイズでも確認した。
- [ ] 同じ写真を再度指定しても既存の成果物が残る。元ファイルは変わっていない。
- [ ] [目視確認の項目](knowledge.md)に従って採用可否を記録した。処理時間はターミナルの `seconds` で比較する。

動作報告の例　「Mac機種／OS／Node版／npm testの結果／原寸のサイズ／2倍対象の有無／1枚の秒数／目視結果／保留事項」。画像や本名を含むログの共有は不要です。

## ファイルの配置

```text
local-portrait-restore/
  package.json  package-lock.json
  restore.cjs  detect.cjs  align.cjs  restore-core.cjs
  scripts/
    models.cjs  parser-edits.json  check.cjs
  gf14.onnx  parts.onnx  yunet.onnx
  LICENSE  THIRD_PARTY_NOTICES.md
  GFPGAN-LICENSE.txt  facexlib-LICENSE.txt  YuNet-LICENSE.txt
  README.md  docs/
  node_modules/    Macで作成
  input/           一括処理の原画
  output/          PNGの保存先
```

## 困ったとき

| 状態 | 復旧方法 |
| --- | --- |
| `package.json` が見つからない | `pwd` と `ls` で確認し、展開したフォルダ直下へ移動 |
| `sharp` や `onnxruntime_binding.node` を読めない | NodeのCPU種別を確認。Mac上で `npm ci --include=optional --ignore-scripts --no-audit --no-fund` を再実行 |
| モデル取得が中断 | 接続を確認して `npm run setup`。照合済みのファイルは再利用。配布元に接続できない場合は利用権限のある手元の同一モデル3点を直下へ |
| SHA-256が不一致 | 該当ファイルを別の場所へ退避。正規のZIPまたは `npm run setup` で入れ直して `npm run verify`。チェックを外さない |
| 写真を読まない、顔がない、複数の顔、大きすぎる | JPEGまたは透明なしPNGに書き出す。向き・人数・顔の大きさを確認し、必要なら元画像から1人を切り出すか別カットへ |
| 一括実行の最後にエラー | 失敗した番号と理由を確認。成功分は残るため、修正後の写真だけを個別指定 |
| 2倍版がない | `extra:false` は対象外。`node detect.cjs "写真のパス"` で `fh`（顔の高さ）を確認できる |
