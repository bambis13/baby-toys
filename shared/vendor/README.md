# 同梱ライブラリ
オフラインで動かすため、CDN ではなくここに置いて読む。使うおもちゃだけが読みこむ（トップやほかのおもちゃは重くならない）。

- `three.min.js`：three.js 0.188.0（MIT、`three.LICENSE.txt`）。軽くするため `three.entry.js` に書いた部品だけを入れてある。
- `rapier/`：物理エンジン Rapier 0.19.0（Apache-2.0、`rapier/LICENSE.txt`）。`rapier.wasm`（約1.5MB、圧縮後 約0.6MB）は配布物そのまま、`rapier.min.js` は `rapier.entry.js` に書いた部品だけ。ころころ3D だけが読みこむ。0.20 以降は wasm が約2倍の大きさになるので 上げていない。
- `face/`：顔さがし（BlazeFace の重みと、自前の計算部分。約230KB）。出典と作り方は `face/README.md`。

部品を足すときは `three.entry.js` に名前を足して作り直す（このフォルダで実行。node_modules はコミットしない）：
```
npm i --no-save three@0.188.0 esbuild@0.28.2
npx esbuild three.entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=three.min.js
```

Rapier を作り直すとき（別のフォルダで。`package/` は npm の中身）：
```
npm pack @dimforge/rapier3d@0.19.0 && tar xzf dimforge-rapier3d-0.19.0.tgz
echo "export * from './rapier_wasm3d_bg.js';" > package/rapier_wasm3d.js   # wasm は rapier.entry.js の start() で自分で読む
cp <このフォルダ>/rapier/rapier.entry.js .
npx esbuild@0.28.2 rapier.entry.js --bundle --minify --format=esm --outfile=<このフォルダ>/rapier/rapier.min.js
cp package/rapier_wasm3d_bg.wasm <このフォルダ>/rapier/rapier.wasm
```
