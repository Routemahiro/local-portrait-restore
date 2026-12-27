# カラー比較写真の出典と処理条件

左が補正前、右が [Local Portrait Restore 4.1（0.4.1）](https://github.com/Routemahiro/local-portrait-restore/tree/eca5c35429f2810ffbba237fc94d7a70e8966de4) の補正後です。5点とも元写真の配布ページに [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) の表示があることを確認しました。撮影者・提供元は各配布ページの表記に基づきます。

| 作例 | 元写真と配布ページ | 撮影者・提供元 | 元写真の利用条件 |
| --- | --- | --- | --- |
| [P11　逆光の横顔](p11.jpg) | [Studio Woman 11.jpg](https://commons.wikimedia.org/wiki/File:Studio_Woman_11.jpg) | [AP Photo（Flickr の Anthro Photo）](https://www.flickr.com/photos/196760291@N04/52438993138/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) |
| [P12　窓辺のポートレート](p12.jpg) | [Woman in front of window (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Woman_in_front_of_window_%28Unsplash%29.jpg) | [Brooke Cagle](https://unsplash.com/photos/xlK1CZDB8aA) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) |
| [P13　陰影の深い横顔](p13.jpg) | [Young man in a pale forest (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Young_man_in_a_pale_forest_%28Unsplash%29.jpg) | [Allef Vinicius](https://unsplash.com/photos/-fyr_ZQuhGc) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) |
| [P14　カールした髪と目元](p14.jpg) | [Confident Eye Contact (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Confident_Eye_Contact_%28Unsplash%29.jpg) | [Tanja Heffner](https://unsplash.com/photos/HKquADJl8CU) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) |
| [P15　小さく写った顔](p15.jpg) | [Where to go? (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Where_to_go%3F_%28Unsplash%29.jpg) | [Luke Braswell](https://unsplash.com/photos/yIr4tlaoUTI) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) |

P11 はFlickr掲載時のCC0をWikimedia Commonsで確認できる写真です。P12〜P15 は、Unsplashが配布条件を変更した2017年6月5日より前のCC0公開分です。個々の配布ページに記録された条件を参照してください。

## 比較の作り方

元写真にぼかしやノイズを加えていません。顔まわりを補正した原寸出力と、同じ場所・大きさの入力を左右に配置しました。左右とも追加の色調整、シャープ処理、拡大・縮小を行わず、白い余白と見出しを付けて1枚のJPEGに書き出しています。2倍版は使っていません。

P11・P12 は元写真の一部を切り出して処理し、P13 は元写真全体を処理しました。P14・P15 は配布サイトが提供する横幅960pxの閲覧用画像をそのまま入力しました。下表の座標は各「使用画像」の左上を原点とするピクセル値で、順に左端、上端、幅、高さです。

| 作例 | 使用画像 | 処理した範囲 | 左右それぞれの表示範囲 |
| --- | --- | --- | --- |
| P11 | [2668 × 4752](https://upload.wikimedia.org/wikipedia/commons/e/ef/Studio_Woman_11.jpg) | 507, 311, 998, 998 | 611, 454, 706, 706 |
| P12 | [5365 × 3577](https://upload.wikimedia.org/wikipedia/commons/d/d0/Woman_in_front_of_window_%28Unsplash%29.jpg) | 2290, 909, 840, 840 | 2370, 1005, 680, 680 |
| P13 | [5184 × 3456](https://upload.wikimedia.org/wikipedia/commons/0/07/Young_man_in_a_pale_forest_%28Unsplash%29.jpg) | 全体 | 2480, 1360, 951, 951 |
| P14 | [960 × 640](https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Confident_Eye_Contact_%28Unsplash%29.jpg/960px-Confident_Eye_Contact_%28Unsplash%29.jpg) | 全体 | 239, 42, 444, 444 |
| P15 | [960 × 395](https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Where_to_go%3F_%28Unsplash%29.jpg/960px-Where_to_go%3F_%28Unsplash%29.jpg) | 全体 | 472, 0, 291, 291 |

## 写真とモデルの扱い

CC0は元写真に関する著作権などの取り扱いです。被写体が本ツールを推薦していることや、広告での肖像利用に同意していることを示すものではありません。写真の利用条件と独自コードのMITライセンスは別です。

復元には [4xFaceUpSharpLDAT](https://github.com/Phhofm/models/releases/tag/4xFaceUpDAT_Series)（Philip Hofmann、[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)）、顔の検出には [YuNet](https://github.com/opencv/opencv_zoo/tree/f12e12798e8314f7c074a6656816c048dcc95b7a/models/face_detection_yunet)（MIT）を使用しました。学習済みモデルに変更は加えていません。
