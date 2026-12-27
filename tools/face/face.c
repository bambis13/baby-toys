// 顔さがし（BlazeFace short-range）を動かすための、必要な計算だけの小さな実装。
// 使い方と作り方は README.md。入力 128x128 RGB（-1〜1）→ 896 個の候補の点数と位置（score / box）。
// 配列はすべて [y][x][チャンネル]。チャンネル数は 4 の倍数に切り上げて持つ。
typedef float v4 __attribute__((vector_size(16)));
typedef unsigned short u16;
#define UP4(n) (((n) + 3) & ~3)
#define EXPORT(name) __attribute__((export_name(#name)))
#define ALIGN __attribute__((aligned(16)))

#define N_WEIGHTS 120000              // 重みの数の上限（16bit 小数）
#define N_PACKED 130000               // 並べかえ後（4の倍数にそろえた分だけ増える）
static u16 raw[N_WEIGHTS];            // JS が face-weights.bin をここに書く
static float packed[N_PACKED] ALIGN;
static float input[128 * 128 * 4] ALIGN;
static float bufA[64 * 64 * 32] ALIGN, bufB[64 * 64 * 32] ALIGN, bufD[64 * 64 * 32] ALIGN;
static float mid[16 * 16 * 88] ALIGN, head[16 * 16 * 96] ALIGN;
static float score[896], box[896 * 16];

EXPORT(weights) u16 *get_weights(void) { return raw; }
EXPORT(input) float *get_input(void) { return input; }
EXPORT(score) float *get_score(void) { return score; }
EXPORT(box) float *get_box(void) { return box; }

static const u16 *rp;                 // init 中：次に読む重み
static float *pp;                     // 次に使う（または書く）並べかえ後の重み

static float half(u16 h) {
  int e = (h >> 10) & 31, m = h & 1023;
  float f = e ? (float)(m + 1024) : (float)m;
  for (int i = e ? e : 1; i < 25; i++) f *= 0.5f;
  for (int i = 25; i < e; i++) f *= 2.0f;
  return h & 0x8000 ? -f : f;
}

// ならび：たたみこみ [出力][ky][kx][入力] + バイアス → [出力4つ組][k][入力][4] + バイアス
static void pack_conv(int out, int kk, int in) {
  const int o4 = UP4(out);
  for (int g = 0; g < o4; g += 4)
    for (int k = 0; k < kk * in; k++)
      for (int j = 0; j < 4; j++) *pp++ = g + j < out ? half(rp[(g + j) * kk * in + k]) : 0;
  rp += out * kk * in;
  for (int j = 0; j < o4; j++) *pp++ = j < out ? half(rp[j]) : 0;
  rp += out;
}
// チャンネルごとの 3x3 [ky][kx][c] + バイアス
static void pack_depthwise(int c) {
  const int c4 = UP4(c);
  for (int k = 0; k < 10; k++) {
    for (int j = 0; j < c4; j++) *pp++ = j < c ? half(rp[j]) : 0;
    rp += c;
  }
}

// { 出力チャンネル, 縮小するか }
static const struct { int out, stride; } BLOCK[] = {
  {24,1},{28,1},{32,2},{36,1},{42,1},{48,2},{56,1},{64,1},{72,1},{80,1},{88,1},
  {96,2},{96,1},{96,1},{96,1},{96,1},
};
#define N_BLOCK 16
#define MID_BLOCK 10                  // 16x16x88 の出力（ここからも候補を出す）

EXPORT(init) int init(void) {
  rp = raw; pp = packed;
  pack_conv(24, 25, 3);
  int c = 24;
  for (int i = 0; i < N_BLOCK; i++) { pack_depthwise(c); pack_conv(BLOCK[i].out, 1, c); c = BLOCK[i].out; }
  pack_conv(2, 1, 88); pack_conv(6, 1, 96); pack_conv(32, 1, 88); pack_conv(96, 1, 96);
  return rp - raw;
}

static inline v4 relu(v4 x) { return (v4)((__typeof__(x > x))x & (x > (v4){0,0,0,0})); }

static void first_conv(const float *in, float *out) {   // 5x5、128→64（左上1・右下2の余白）
  const float *w0 = pp;
  const v4 *bias = (const v4 *)(w0 + 24 * 25 * 3);
  for (int y = 0; y < 64; y++) for (int x = 0; x < 64; x++, out += 24)
    for (int g = 0; g < 6; g++) {
      const v4 *w = (const v4 *)(w0 + g * 25 * 3 * 4);
      v4 a = bias[g];
      for (int ky = 0; ky < 5; ky++) {
        const int iy = y * 2 + ky - 1;
        if (iy < 0 || iy > 127) continue;
        for (int kx = 0; kx < 5; kx++) {
          const int ix = x * 2 + kx - 1;
          if (ix < 0 || ix > 127) continue;
          const float *p = in + (iy * 128 + ix) * 3;
          const v4 *q = w + (ky * 5 + kx) * 3;
          a += q[0] * p[0] + q[1] * p[1] + q[2] * p[2];
        }
      }
      ((v4 *)out)[g] = relu(a);
    }
  pp += 24 * 25 * 3 + 24;
}

static void depthwise(const float *in, float *out, int n, int c, int stride) {
  const int c4 = UP4(c) / 4, m = n / stride, off = stride == 1 ? -1 : 0;
  const v4 *w = (const v4 *)pp, *bias = w + 9 * c4;
  const v4 *src = (const v4 *)in;
  v4 *dst = (v4 *)out;
  for (int y = 0; y < m; y++) for (int x = 0; x < m; x++, dst += c4) {
    for (int g = 0; g < c4; g++) dst[g] = bias[g];
    for (int ky = 0; ky < 3; ky++) {
      const int iy = y * stride + ky + off;
      if (iy < 0 || iy >= n) continue;
      for (int kx = 0; kx < 3; kx++) {
        const int ix = x * stride + kx + off;
        if (ix < 0 || ix >= n) continue;
        const v4 *p = src + (iy * n + ix) * c4, *q = w + (ky * 3 + kx) * c4;
        for (int g = 0; g < c4; g++) dst[g] += p[g] * q[g];
      }
    }
  }
  pp += 10 * c4 * 4;
}

static void pointwise(const float *in, float *out, int n, int cin, int cout) {
  const int i4 = UP4(cin), o4 = UP4(cout) / 4;
  const float *w0 = pp;
  const v4 *bias = (const v4 *)(w0 + o4 * 4 * cin);
  for (int p = 0; p < n * n; p++, in += i4, out += o4 * 4)
    for (int g = 0; g < o4; g++) {
      const v4 *w = (const v4 *)(w0 + g * 4 * cin);
      v4 a = bias[g];
      for (int i = 0; i < cin; i++) a += w[i] * in[i];
      ((v4 *)out)[g] = a;
    }
  pp += o4 * 4 * cin + o4 * 4;
}

// 元の値（縮小するときは 2x2 の最大）を足して、マイナスを 0 にする。増えたチャンネルには何も足さない
static void residual(const float *in, float *out, int n, int cin, int cout, int stride) {
  const int i4 = UP4(cin) / 4, o4 = UP4(cout) / 4, m = n / stride;
  const v4 *src = (const v4 *)in;
  v4 *dst = (v4 *)out;
  for (int y = 0; y < m; y++) for (int x = 0; x < m; x++, dst += o4) {
    const v4 *p = src + (y * n + x) * stride * i4;
    for (int g = 0; g < o4; g++) {
      v4 a = dst[g];
      if (g < i4) {
        v4 s = p[g];
        if (stride == 2) {
          const v4 q[3] = { p[g + i4], p[g + n * i4], p[g + n * i4 + i4] };
          for (int k = 0; k < 3; k++) s = s + relu(q[k] - s);   // max(s, q)
        }
        a += s;
      }
      dst[g] = relu(a);
    }
  }
}

EXPORT(run) void run(void) {
  pp = packed;
  first_conv(input, bufA);
  float *a = bufA, *b = bufB;
  int n = 64, c = 24;
  for (int i = 0; i < N_BLOCK; i++) {
    const int o = BLOCK[i].out, s = BLOCK[i].stride;
    depthwise(a, bufD, n, c, s);
    pointwise(bufD, b, n / s, c, o);
    residual(a, b, n, c, o, s);
    float *t = a; a = b; b = t;
    n /= s; c = o;
    if (i == MID_BLOCK) for (int k = 0; k < 16 * 16 * 88; k++) mid[k] = a[k];
  }
  pointwise(mid, head, 16, 88, 2);
  for (int p = 0; p < 256; p++) for (int j = 0; j < 2; j++) score[p * 2 + j] = head[p * 4 + j];
  pointwise(a, head, 8, 96, 6);
  for (int p = 0; p < 64; p++) for (int j = 0; j < 6; j++) score[512 + p * 6 + j] = head[p * 8 + j];
  pointwise(mid, head, 16, 88, 32);
  for (int k = 0; k < 512 * 16; k++) box[k] = head[k];
  pointwise(a, head, 8, 96, 96);
  for (int k = 0; k < 384 * 16; k++) box[512 * 16 + k] = head[k];
}
