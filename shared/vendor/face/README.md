# 顔さがし
カメラの映像から顔（目・鼻・口の位置）を見つける部品。端末の中だけで動き、外部との通信はしない。`toys/mirror/finder.js` が読む。

- `weights.bin`：Google MediaPipe の BlazeFace（short-range、[配布元](https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite)）から重みだけを取り出したもの。ライセンスは Apache License 2.0（https://www.apache.org/licenses/LICENSE-2.0 、`LICENSE.txt`）。並べかえた以外は変えていない。
- `simd.wasm`／`base.wasm`：それを動かす計算部分。元は `tools/face/face.c`（このリポジトリで書いたもの）。`base` は古い端末用。

MediaPipe 本体（約10MB）を入れないのは、アプリを重くしないため。作り直すとき：
```
pip install tflite
python tools/face/weights.py blaze_face_short_range.tflite shared/vendor/face/weights.bin
tools/face/build.sh      # 要 clang と wasm-ld
```
