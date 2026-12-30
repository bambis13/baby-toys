// Rapier のうち、おもちゃで使うものだけを選んで rapier.min.js にまとめる（作り方は README.md）
import * as bg from './package/rapier_wasm3d_bg.js';
export { ActiveEvents, CoefficientCombineRule, ColliderDesc, EventQueue, JointData, RigidBodyDesc, TriMeshFlags, World } from './package/exports.js';
// bytes：rapier.wasm の中身。1回だけ呼ぶ
export async function start(bytes) {
  const { instance } = await WebAssembly.instantiate(bytes, { './rapier_wasm3d_bg.js': bg });
  bg.__wbg_set_wasm(instance.exports);
}
