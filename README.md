# Local Portrait Restore 4.1

**正式版　0.4.1**　[Macでの導入](docs/macos.md) ・ [利用ガイド](docs/knowledge.md) ・ [第4版との比較](docs/evaluation.md)

ピントの甘い一人の肖像写真を、端末内で補正します。顔の位置と傾きに合わせて、まぶた・毛先・口元を見やすくし、元の色と構図を保った原寸PNGを作ります。小さな顔では2倍版も作ります。元ファイルを上書きしません。

第4.1版は **商用利用が明記された2モデル** で動作します。復元に Philip Hofmann の [4xFaceUpSharpLDAT](https://github.com/Phhofm/models/releases/tag/4xFaceUpDAT_Series)（CC BY 4.0）、顔検出に [YuNet](https://github.com/opencv/opencv_zoo/tree/f12e12798e8314f7c074a6656816c048dcc95b7a/models/face_detection_yunet)（MIT）を使用します。独自コードは [MIT](LICENSE) です。引き継ぎや再配布では [第三者のクレジットと条件](THIRD_PARTY_NOTICES.md) を残してください。

## 第4版からの変更

復元には1つのモデルを2通りの解像度で使い、顔の各部は両目・鼻・口角の5点から推定します。旧版からモデルをコピーする必要はありません。原寸と条件付き2倍版の出力方法は共通です。

## 最初の1枚

Node.js 22系とnpmを使います。GitHubの「Code → Download ZIP」で取得して展開するか、リポジトリをクローンしてください。`package.json` のあるフォルダで次を実行します。GitHub版は初回の `setup` で2つのモデルを取得・照合します。別途モデル同梱版を受け取った場合も同じ手順で、同梱済みのモデルは照合だけを行います。

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run setup
npm test
```

`input` にJPEGまたはPNGを入れ、`npm run restore`。完了した画像は `output` の `元の名前_顔補正.png` です。毎回指定する場合は `npm run restore -- "/path/to/photo.jpg"` も使えます。セットアップ後の補正はネット接続不要です。Photoshop、外部の画像API、GPUは不要です。

- **対象**　顔が1人だけ確認できる、透過なしの静止画。60メガピクセル以下、検出した顔の高さが1,450px以下。
- **確認**　まず原寸で目線、まぶた、歯、口角、肌を見比べます。次に掲載サイズで髪の境界、手元や背景を確認します。目や歯を含む細部は推定です。事実を証明する画像や本人確認には使わないでください。原画の加工・掲載権と本人の同意は別途確認します。
- **小さい顔**　顔の高さが315px未満、かつ全体が12メガピクセル以下なら `_2x.png` も保存します。2倍版は背景を含めて補間し、圧縮跡を軽く均すことがあります。
- **版の区別**　第4版を使っていた場合は別フォルダへ導入し、元写真を入力してください。補正済みの出力に重ねて適用すると細部が変わり過ぎることがあります。

[Mac導入手順](docs/macos.md) ・ [処理の仕組み](docs/technical.md) ・ [評価の読み方](docs/evaluation.md) ・ [比較](docs/comparison.md) ・ [引き継ぎ](docs/knowledge.md)
