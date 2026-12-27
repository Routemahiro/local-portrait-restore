# Local Portrait Restore 4.1

**正式版　0.4.1**　[Macでの導入](docs/macos.md) ・ [利用ガイド](docs/knowledge.md) ・ [第4版との比較](docs/evaluation.md)

ピントの甘い一人の肖像写真を、端末内で補正します。顔の位置と傾きに合わせて、まぶた・毛先・口元を見やすくし、元の色と構図を保った原寸PNGを作ります。小さな顔では2倍版も作ります。元ファイルを上書きしません。

第4.1版は **商用利用が明記された2モデル** で動作します。復元に Philip Hofmann の [4xFaceUpSharpLDAT](https://github.com/Phhofm/models/releases/tag/4xFaceUpDAT_Series)（CC BY 4.0）、顔検出に [YuNet](https://github.com/opencv/opencv_zoo/tree/f12e12798e8314f7c074a6656816c048dcc95b7a/models/face_detection_yunet)（MIT）を使用します。独自コードは [MIT](LICENSE) です。引き継ぎや再配布では [第三者のクレジットと条件](THIRD_PARTY_NOTICES.md) を残してください。

## 9枚で見る補正前と補正後

カラー写真5枚と古い肖像写真4枚を、各組の**左に元写真、右に補正後**の順で並べました。目元や髪の輪郭を見比べてみてください。比較用のぼかしやノイズは加えていません。

[![9組の顔を3行3列に並べた比較。各組の左が補正前、右が補正後。上段は逆光の横顔、木漏れ日の肖像、窓辺の写真。中段はセピアの肖像、陰影の深い横顔、白いひげの男性。下段は巻き髪、楕円の肖像、小さく写った顔。](docs/examples/overview.jpg)](docs/examples/overview.jpg)

[カラー写真5枚を開く](#gallery) ・ [古い肖像写真4枚を開く](#portraits) ・ [写真の出典と比較条件](docs/examples/README.md)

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

<a id="gallery"></a>

## カラー写真の補正例（5枚）

写真をクリックすると、左右の同じ範囲を原寸で比較できます。明るさや顔の大きさで仕上がりが変わります。掲載前には元写真と見比べて、目線や表情、肌の質感が自然に残っているかを確認してください。

**P11　逆光の横顔**　手前のまつ毛と唇の輪郭、頬にかかる細い髪に注目してください。

[![逆光の横顔。左が補正前、右が第4.1版による補正後](docs/examples/p11.jpg)](docs/examples/p11.jpg)

[写真　AP Photo（Flickr の Anthro Photo）](https://commons.wikimedia.org/wiki/File:Studio_Woman_11.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja)

**P12　窓辺のポートレート**　目元の輪郭がはっきりする一方で、そばかすや肌の細かな質感も薄くなっています。

[![窓辺のポートレート。左が補正前、右が第4.1版による補正後](docs/examples/p12.jpg)](docs/examples/p12.jpg)

[写真　Brooke Cagle](https://commons.wikimedia.org/wiki/File:Woman_in_front_of_window_%28Unsplash%29.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja)

**P13　陰影の深い横顔**　頬の粒状感が減り、暗い部分の目元が見やすくなります。ひげの質感も見比べてください。

[![陰影の深い横顔。左が補正前、右が第4.1版による補正後](docs/examples/p13.jpg)](docs/examples/p13.jpg)

[写真　Allef Vinicius](https://commons.wikimedia.org/wiki/File:Young_man_in_a_pale_forest_%28Unsplash%29.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja)

**P14　カールした髪と目元**　目元にかかる髪、まつ毛と眉の境界、唇の細かな線を見比べてください。

[![カールした髪と目元。左が補正前、右が第4.1版による補正後](docs/examples/p14.jpg)](docs/examples/p14.jpg)

[写真　Tanja Heffner](https://commons.wikimedia.org/wiki/File:Confident_Eye_Contact_%28Unsplash%29.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja)

**P15　小さく写った顔**　顔の高さが約209pxの例です。瞳の反射や歯の境界には推定した細部が含まれます。

[![小さく写った顔。左が補正前、右が第4.1版による補正後](docs/examples/p15.jpg)](docs/examples/p15.jpg)

[写真　Luke Braswell](https://commons.wikimedia.org/wiki/File:Where_to_go%3F_%28Unsplash%29.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja)

<a id="portraits"></a>

## 古い肖像写真の補正例（4枚）

台紙や背景も含めた写真全体を載せています。画像を開いて顔まわりを拡大すると、[冒頭の一覧](docs/examples/overview.jpg)と同じ箇所を原寸で確認できます。補正で見えるようになった細部にはAIの推定が含まれます。

**P07　木漏れ日の中の肖像**　木漏れ日の柔らかさが残る中で、まぶたと唇の線がはっきりします。

[![Christian Waller。左が補正前、右が第4.1版による補正後](docs/examples/p07.jpg)](docs/examples/p07.jpg)

[写真　Jack Cato《Christian Waller》](https://commons.wikimedia.org/wiki/File:JackCATOChristianWALLER.jpg)（1930年代） · [National Gallery of Victoria](https://www.ngv.vic.gov.au/explore/collection/work/62064/) · パブリックドメイン

**P08　セピアの肖像**　髪の分け目や目尻が見やすくなります。頬の細かな斑点が薄くなる点も見比べてください。

[![Mary Ryan。左が補正前、右が第4.1版による補正後](docs/examples/p08.jpg)](docs/examples/p08.jpg)

[写真　Julia Margaret Cameron《Mary Ryan》](https://commons.wikimedia.org/wiki/File:-Mary_Ryan-_MET_DP295257.jpg)（1865〜66年） · The Metropolitan Museum of Art · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja)

**P09　楕円の肖像**　淡い階調の中で、左右の瞳やまぶたの線がどう変わるかに注目してください。

[![A Beautiful Vision。左が補正前、右が第4.1版による補正後](docs/examples/p09.jpg)](docs/examples/p09.jpg)

[写真　Julia Margaret Cameron《A Beautiful Vision》](https://commons.wikimedia.org/wiki/File:A_Beautiful_Vision.jpg)（1872年） · Art Institute of Chicago · パブリックドメイン

**P10　白いひげと陰影**　白い髪とひげの毛筋がくっきりします。目の下のしわや影も強く出ています。

[![James Rogers。左が補正前、右が第4.1版による補正後](docs/examples/p10.jpg)](docs/examples/p10.jpg)

[写真　Julia Margaret Cameron《James Rogers》](https://commons.wikimedia.org/wiki/File:-James_Rogers-_MET_DP295225.jpg)（1867年） · The Metropolitan Museum of Art · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja)

[各写真の出典・利用条件・処理範囲](docs/examples/README.md)
