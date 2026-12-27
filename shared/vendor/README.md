# 同梱ライブラリ
オフラインで動かすため、CDN ではなくここに置いて読む。使うおもちゃだけが読みこむ（トップやほかのおもちゃは重くならない）。

- `three.min.js`：three.js 0.188.0（MIT、`three.LICENSE.txt`）。軽くするため `three.entry.js` に書いた部品だけを入れてある。
- `face/`：顔さがし（BlazeFace の重みと、自前の計算部分。約230KB）。出典と作り方は `face/README.md`。

部品を足すときは `three.entry.js` に名前を足して作り直す（このフォルダで実行。node_modules はコミットしない）：
```
npm i --no-save three@0.188.0 esbuild@0.28.2
npx esbuild three.entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=three.min.js
```
