# 第4.1版のライセンスとクレジット

**独自コード**　[MIT License](LICENSE) © 2026 Routemahiro。商用利用、改変、再配布を許諾します。著作権表示と許諾文を残してください。第三者のファイルにはそれぞれの条件が適用されます。

## 画像の補正に使うモデル

**4xFaceUpSharpLDAT** by Philip Hofmann (Phhofm / Phips)
[作者による配布と許諾](https://github.com/Phhofm/models/releases/tag/4xFaceUpDAT_Series) ・ [モデルカード](https://huggingface.co/Phips/4xFaceUpSharpLDAT) ・ [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ・ [日本語の概要](https://creativecommons.org/licenses/by/4.0/deed.ja)

- 作者配布の [4xFaceUpSharpLDAT_fp32_opset17.onnx](https://github.com/Phhofm/models/releases/download/4xFaceUpDAT_Series/4xFaceUpSharpLDAT_fp32_opset17.onnx) を `4xFaceUpSharpLDAT.onnx` に改名。ファイルの内容と重みは無変更。位置合わせ、入力のコントラスト調整、複数の推定結果の統合、輪郭処理はこのツール側の実装。
- 営利目的の利用、改変、共有が可能です。モデルを配布・共有する場合は、上記の作品名、著作者名、出典、ライセンス表記とリンク、変更点を保ち、変更を加えたら追記してください。作者が本製品を推奨しているとの表示はしないでください。モデルに追加の制限を課さないでください。
- モデルを同梱する場合にそのまま使える表記
  **4xFaceUpSharpLDAT © Philip Hofmann. [Source](https://github.com/Phhofm/models/releases/tag/4xFaceUpDAT_Series). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original ONNX file renamed only.**

**YuNet 2023mar**　顔の位置と5点の検出用。[OpenCV Zooのモデル別の許諾](https://github.com/opencv/opencv_zoo/tree/f12e12798e8314f7c074a6656816c048dcc95b7a/models/face_detection_yunet) ・ [MITライセンス全文](YuNet-LICENSE.txt)。© 2020 Shiqi Yu。配布ファイルを `yunet.onnx` に改名し内容は無変更です。複製・再配布時は著作権表示と許諾文を残してください。

[facexlib](https://github.com/xinntao/facexlib/blob/master/facexlib/utils/face_restoration_helper.py) の5点の基準座標を使用。© 2020 Xintao Wang。[MITライセンス全文](facexlib-LICENSE.txt)。顔の部位分類モデルやライブラリ本体は使いません。

## 渡すものと確認事項

- **ツール一式**　モデル同梱版には本書、LICENSE、YuNet-LICENSE.txt、facexlib-LICENSE.txt を残してください。コード単独版では実行前に取得する2ファイルも上記の条件に従います。照合値は [scripts/models.cjs](scripts/models.cjs) にあります。
- **写真**　元写真を加工・掲載できる権利と本人の同意、掲載内容の正確性は別途確認してください。モデルの利用許諾で写真の権利は取得できません。生成した細部には事実と異なる推定が含まれます。写真が一律にMITやCC BYになるという意味でもありません。
- **業務での使用例**　許可を得た宣材写真を端末内で補正し、担当者が本人らしさを確認して掲載候補を選ぶ。ツールの引き継ぎでは同梱の表示とライセンス文を保存する。READMEに掲載した9枚の元写真のうち、P08・P10〜P15はCC0 1.0、P07・P09は配布元でパブリックドメインと表示されています。[写真ごとの出典と処理条件](docs/examples/README.md)を参照してください。比較画像を動作に使うことはありません。

## ライブラリ

- [ONNX Runtime 1.21.0](https://github.com/microsoft/onnxruntime/blob/v1.21.0/LICENSE) はMIT。[sharp 0.34.5](https://github.com/lovell/sharp/blob/v0.34.5/LICENSE) はApache-2.0。libvips等には各ライセンスが適用されます。
- [package-lock.json](package-lock.json) で版を記録し、各端末の npm で導入します。node_modules は同梱していません。再配布する場合は各パッケージのライセンス・通知文を確認してください。
