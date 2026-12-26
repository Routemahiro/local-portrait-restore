# Macで第4.1版を使う

正式版は `0.4.1` です。Windows x64のNode.js 22で検証済みです。Mac実機での動作と速度は移行先で確認します。専用のアカウントやAPIキーは不要です。

## 1　入手方法を選ぶ

**モデル同梱ZIPを受け取った場合**　`local-portrait-restore-0.4.1-mac.zip` と同名の `.sha256` をダウンロードフォルダに置きます。次を実行して `OK` を確認してから、FinderでZIPを展開します。

```sh
cd "$HOME/Downloads"
shasum -a 256 -c local-portrait-restore-0.4.1-mac.zip.sha256
```

**GitHubから取得する場合**　[公開リポジトリ](https://github.com/Routemahiro/local-portrait-restore) の「Code → Download ZIP」を展開します。第4.1版を固定したい場合は、引き継ぎ資料に記載されたコミットの「Browse files」から取得します。GitHub版にはモデルを同梱していないので、下のセットアップでダウンロードします。

## 2　初回の準備

MacにNode.js 22系とnpmを用意します。展開したフォルダは旧版とは別に置きます。ターミナルで `cd ` と入力し、`package.json` があるフォルダをFinderからドラッグしてReturnを押すと、その場所に移動できます。以下は同梱版をダウンロードフォルダに展開した例です。GitHub版や移動済みのフォルダでは先頭の行を実際の場所に合わせます。

```sh
cd "$HOME/Downloads/local-portrait-restore-0.4.1"
node -v
node -p "process.arch"
node -p "require('./package.json').version"
```

版が `0.4.1` であることを確認します。Apple Siliconでは通常 `arm64`、Intel Macでは `x64` と表示されます。Windowsのnode_modulesは持ち込みません。

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run setup
npm run verify
npm test
open input
```

初回はnpmのダウンロードに通信が必要です。セットアップは `yunet.onnx` と `4xFaceUpSharpLDAT.onnx` を照合し、不足時だけ取得します。2つの「照合OK」と最後の「動作確認OK」を確認します。認証情報のコピーは不要です。

## 3　最初の1枚

`input` に使用許可のある1人のJPEGか透過のないPNGを1枚置きます。HEICの場合はJPEGに書き出します。同じターミナルで次を実行します。

```sh
npm run restore
open output
```

- 元のファイルが残り、同じ縦横サイズの `_顔補正.png` が出ることを確認します。顔の高さが315px未満かつ全体が1,200万画素以下のときのみ2倍版も出ます。
- 元写真と画像を見比べ、目線・表情・歯・髪の境界に違和感がないか確認します。原寸版は顔周辺を補正します。2倍版は背景も含めて拡大します。
- 同じ名前の出力があると連番で保存します。入力を入れ替え、次回からは手順3を繰り返します。セットアップ後の写真処理はオフラインで行えます。
- 移行の記録には、MacのCPU種別、Node.jsの版、設置先、動作テスト結果、処理秒数、出力寸法と目視所見を残します。個人名や写真は不要です。

## うまく動かない場合

- ZIPやモデルの照合が合わない場合は、受け取ったファイルの版を確認して再取得します。旧版のモデルは使用しません。
- sharpの読み込みに失敗した場合は、NodeのCPU種別を確認し、Macで `npm ci --include=optional --ignore-scripts --no-audit --no-fund` を実行します。
- 複数の顔がある場合は、1人だけが写るようにコピーを切り出します。顔の高さが1,450pxを超える場合や全体が6,000万画素を超える場合は、元写真を残して縮小したコピーを使います。
