// ころころ3D：コースの一覧。[はじまり, しかけ…, ゴール]。
// 物理しだいで つながらない並びも あるので、足す・変えるときは テスト（node tools/test/run.js bugs ころころ3D）で さいごまで行くか確かめる。
// しかけの形や 物理の数字（build.js・parts.js）を変えたときも同じ。
import { Course } from './build.js';
import { START, ROW, GOAL } from './parts.js';
export const LIST = [
  'ball funnel domino pendulum tower',
  'domino bells drums seesaw pins',
  'car jump snake wave rain',
  'hammer ride xylo grow box',
  'ball loop wheel jump rocket',
  'domino pegs friends wheel tower',
  'car xylo spiral domino pins',
  'hammer loop funnel pendulum rain',
  'ball ride snake friends box',
  'domino grow drums bells rocket',
  'car friends wave pegs tower',
  'hammer pendulum seesaw snake pins',
  'ball wave domino ride rain',
  'domino seesaw drums spiral box',
  'car bells jump grow rocket',
  'hammer wheel pendulum spiral tower',
  'ball jump seesaw loop pins',
  'domino funnel wave snake rain',
  'car loop bells xylo box',
  'hammer domino drums pegs rocket',
  'ball grow funnel ride tower',
  'domino drums bells pegs pins',
  'car wheel friends xylo rain',
  'hammer xylo grow ride box',
  'ball wheel loop pendulum rocket',
  'hammer ride snake spiral box',
  'car xylo bells spiral rocket',
  'ball xylo drums domino tower',
  'hammer bells pendulum drums rain',
  'car seesaw friends grow tower'
];
export function make(i, text = LIST[i]) {
  const names = text.split(' '), b = new Course(i * 97 + 5);
  names.forEach((n, j) => {
    const set = j === 0 ? START : j === names.length - 1 ? GOAL : ROW;
    b.tier(set[n].rise, set[n].dash); set[n](b);
  });
  if (b.open.length) b.cut();
  b.name = text; return b.ready();
}
