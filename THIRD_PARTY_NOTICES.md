# 第三者モデル・ライブラリの利用条件

[Local Portrait Restoreの独自コードの利用条件](LICENSE)が適用されるのは、作者自身が許諾できる部分に限られます。第三者のコード、学習済みモデル、変換済みモデルにはそれぞれの権利者の条件が適用されます。

**リポジトリには、学習済みモデル、人物写真、モデル同梱ZIPを収録していません。** `npm run setup` で不足するモデルを外部の配布元から取得します。以下は第4版（0.4.0）の取得先と確認事項です。配布元の表示と、原著作者が個々のファイルに対して許諾した範囲を区別しています。

## 取得する3つのモデル

| ファイル | 取得元と用途 | 配布元のライセンス表記 |
| --- | --- | --- |
| `yunet.onnx` | [OpenCV ZooのYuNet 2023mar](https://github.com/opencv/opencv_zoo/tree/f12e12798e8314f7c074a6656816c048dcc95b7a/models/face_detection_yunet) で顔を検出 | [MIT](YuNet-LICENSE.txt) |
| `gf14.onnx` | [GFPGAN v1.4](https://github.com/TencentARC/GFPGAN/releases/tag/v1.3.0) の顔復元モデルをONNXへ変換したもの | [ONNX配布元](https://huggingface.co/smile-forge/real-esrgan-gfpgan-onnx#licences)はClean版をApache-2.0と記載。下記の例外に注意 |
| `parts.onnx` | [facexlib v0.2.2のParseNet](https://github.com/xinntao/facexlib/releases/tag/v0.2.2) を変換し、部位分類を取り出したもの | [ONNX配布元](https://huggingface.co/smile-forge/real-esrgan-gfpgan-onnx#licences)と[facexlib](facexlib-LICENSE.txt)はMITと表記。下記の由来に注意 |

### GFPGAN v1.4

[GFPGANのライセンス原文](GFPGAN-LICENSE.txt) は原則Apache-2.0で、第三者の構成部分を例外としています。NVIDIAのStyleGAN2関連部分には研究・評価に限定する条件、DFDNet由来の部分にはCC BY-NC-SA 4.0の記載があります。

今回の[変換手順](https://huggingface.co/smile-forge/real-esrgan-gfpgan-onnx/blob/f19c6148e7624a4715961683460f3d0c45125edb/upstream.py)は、専用のCUDA演算を必要としない[Clean実装](https://github.com/TencentARC/GFPGAN/blob/7552a7791caad982045a7bbe5634bbf1cd5c8679/gfpgan/archs/gfpganv1_clean_arch.py)を選んでいます。第三者の制限が変換済みの重み全体に及ぶか、重み単体の商用利用が許諾されているかについて、本プロジェクトは保証しません。[開発元への確認事項](https://github.com/TencentARC/GFPGAN/issues/652)も参照してください。

### ParseNet

[facexlibのParseNet実装](https://github.com/xinntao/facexlib/blob/260620ae93990a300f4b16448df9bb459f1caba9/facexlib/parsing/parsenet.py#L1)は、PSFRGANを改変した旨を記載しています。[PSFRGANのライセンス](https://github.com/chaofengc/PSFRGAN/blob/master/LICENSE) は [CC BY-NC-SA 4.0（表示・非営利・継承）](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ja) です。facexlibのMIT表記だけでは、元の実装に関する許諾と、そこから派生したモデルの利用条件のすべてを確認できません。PSFRGANの条件が別途配布されている重みや、独自コード全体に一律で及ぶとも判断していません。

本ツールは [ONNX変換版の固定リビジョン](https://huggingface.co/smile-forge/real-esrgan-gfpgan-onnx/tree/f19c6148e7624a4715961683460f3d0c45125edb) から `face-parser.onnx` を取得し、二値化前の19クラスの出力を使えるように末尾のグラフを変更します。学習済みの重みは変更しません。[変換内容とSHA-256](docs/technical.md) および [取得処理](scripts/models.cjs) を参照してください。

## 利用前に確認すること

- **業務利用・商用利用**　無償の作業でも、事業の広告や集客に使う場合は非営利とは限りません。使用するモデルと用途について、配布元や権利者の条件を確認してください。本プロジェクトから第三者モデルの商用許諾は付与しません。
- **再配布**　モデルをアプリやZIPに同梱する場合は、変換後のファイルも含めて配布権限、表示義務、変更の明記、ライセンス文の添付などを確認してください。
- **入出力の写真**　元画像の加工・掲載許可と、写っている人の同意は別に確認してください。コードの利用条件だけで写真を使う権利は得られません。

## その他の依存関係

- [ONNX Runtime 1.21.0](https://github.com/microsoft/onnxruntime/blob/v1.21.0/LICENSE) はMIT。ネイティブバイナリ内の第三者の構成部分には追加の条件がある場合があります。
- [sharp 0.34.5](https://github.com/lovell/sharp/blob/v0.34.5/LICENSE) はApache-2.0。libvipsなどの関連ライブラリには独自の条件があります。
- 依存関係の版は [package-lock.json](package-lock.json) に記録しています。`node_modules` は同梱しません。ライブラリを再配布する場合は各パッケージのライセンスと通知文も確認してください。
