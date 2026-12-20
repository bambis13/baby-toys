# あかちゃんの おもちゃばこ

1歳児向けのスマホおもちゃ集（PWA）。GitHub Pages で公開し、ホーム画面に追加するとオフラインで遊べます。
飛行機や電車でも使えるよう、**どのおもちゃも音なしで楽しめる**ことを前提にしています。

## おもちゃ
- `toys/phone/` でんわごっこ：どうぶつから電話がかかってきて、ことば・なきごえクイズ・おはなし・あそびをしてくれる。声は端末の日本語読み上げ（Web Speech API）を使い、音なし設定では絵と振動だけで進む。
- `toys/peekaboo/` いないいないばあ：タップすると手でかくれていた動物が「ばあ！」と顔を出す。音は一切なし、見た目と振動だけ（振動はAndroidのみ）。
- `toys/ehon/` めくりえほん：ねこのおさんぽの9ページの絵本。スワイプか画面の端タップでめくれて、絵をタップすると動く。音は出さない（対応端末は軽く振動）。
- `toys/animals/` どうぶつタッチ：動物のカードをタップすると、その動物が大きく出て動き、名前と鳴き声が文字で出る。音なし（見た目と振動）。

## 構成（おもちゃを追加するとき）
- 各おもちゃは `toys/<名前>/index.html` に自己完結で置く（外部CDNなど外部依存なし）。
- トップ `index.html` の `.toys` に `<a class="toy" href="toys/<名前>/">` のタイルを追加する。
- `sw.js` の `FILES` にそのおもちゃのファイルを追加し、`VERSION` を上げる。sw.js はネット優先（つながらなければキャッシュ）なので、インストール済みアプリも起動時に最新版になる。トップ右下の「アップデート」ボタンで手動更新もできる（版数も表示）。
- 共通JS `shared/common.js`（`window.BabyToys`）:
  - `load()/save()` … 共通設定（`sound` が false なら音を出さない、`vibrate`、`childName` など）
  - `babyProof()` … ズーム・長押しメニュー防止
  - 読み込むだけで自動的に：戻るジェスチャー無効化、引っ張り更新／スクロール停止、`href="../../"` のもどるリンクを長押し（1.2秒）でだけ動くようにする
  - `vibrate(pattern)`、`keepAwake(on)`、`registerSW("../../sw.js")`
- 共通デザイン `shared/theme.css`（北欧の木のおもちゃ風）: 各ページの `<style>` より前に `<link rel="stylesheet" href="../../shared/theme.css">` で読む。
  - 色は CSS 変数：白木 `--birch`、文字 `--ink`、くすみ原色 `--paint-red / yellow / blue / green / orange / pink / teal`、フォント `--font`
  - `.wood` … 木目の背景、`.block` … ペンキを塗った木のブロック（`--paint` で色を指定）
  - もどるリンク（`href="../../"`）は自動で木のつまみの見た目になる
  - 新しい絵は、あざやかすぎる色を避けて上のくすみ色に寄せる（原色→少しくすませる、白→クリーム、黒→こげ茶）
- 各おもちゃ固有のCSSはそれぞれの index.html に持つ。マニフェストはルートの `manifest.webmanifest` を `../../manifest.webmanifest` で参照。

## 公開
main にマージすると GitHub Actions（`.github/workflows/publish.yml`）が gh-pages ブランチへ反映し、https://bambis13.github.io/baby-toys/ が更新されます。

## ローカルで動かす
```
python3 -m http.server 8000
# http://localhost:8000/ を開く
```
