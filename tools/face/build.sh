#!/bin/sh
# face.c から WebAssembly を作る。simd = 速い版（ふつうはこちら）、base = 古い端末用（iOS 16.3 以前など）
set -e
cd "$(dirname "$0")"
OUT=../../shared/vendor/face
F="--target=wasm32 -O3 -ffast-math -fno-math-errno -nostdlib -fno-builtin -fvisibility=hidden -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=65536"
clang $F -msimd128 -o $OUT/simd.wasm face.c
clang $F -mno-simd128 -o $OUT/base.wasm face.c
ls -l $OUT
