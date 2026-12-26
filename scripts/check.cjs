'use strict';
// 人物写真を用いずに、2モデルの読込・推論・出力型と形状をテストする。
const assert = require('node:assert/strict');
const { check } = require('./models.cjs');
const { input, detect, sharp } = require('../detect.cjs');
const { loadModels, infer, transform } = require('../align.cjs');

function checkBrightBackground() {
  // 白地の傾斜境界と強い線。移動平均の丸めから非数や黒い矩形が生じないこと。
  const { combine } = require('../restore-core.cjs');
  const f = {pts: [[193,240],[319,240],[257,314],[201,371],[313,371]]};
  const make = width => {
    const data = Buffer.alloc(3 * 512 * 512, 255);
    for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
      const t = 298 + 52 * Math.sin(y / 46) - x;
      if (t <= 0) continue;
      const j = 3 * (y * 512 + x);
      data.fill(255 - Math.round((154 + 45 * Math.sin(x / 11)) * Math.min(1, t / width)), j, j + 3);
    }
    return data;
  };
  const { channels } = combine(make(13), make(5), make(6), f);
  for (const c of channels) {
    assert(c.every(Number.isFinite));
    for (let y = 0; y < 512; y++) assert(c[y * 512 + 460] > 250);
  }
}

async function main() {
  check();
  checkBrightBackground();
  const flat = await sharp({ create: {
    width: 640, height: 480, channels: 3, background: '#888888'
  }}).png().toBuffer();
  const image = await input(flat);
  assert.equal(image.w, 640);
  assert.equal(image.h, 480);
  await assert.rejects(detect(image), /顔を検出できません/);
  const tf = transform({ pts: [[30, 45], [65, 45], [48, 55], [35, 70], [60, 70]] });
  const [x, y] = tf.inv(...tf.map(50, 40));
  assert(Math.hypot(x - 50, y - 40) < 1e-6);
  const models = await loadModels();
  try {
    const gray = Buffer.alloc(512 * 512 * 3, 128);
    const face = await infer(models, gray);
    assert.equal(face.length, gray.length);

    const other = await infer(models, gray, true);
    assert.equal(other.length, gray.length);
    // 2つの解像度で中間調が大きく変わらないこと。
    for (const img of [face, other]) {
      const avg = img.reduce((s,v) => s + v, 0) / img.length;
      assert(Math.abs(avg - 128) < 12);
    }
  } finally {
    await models.close();
  }
  console.log('動作確認OK ' + process.platform + '/' + process.arch + ' Node ' + process.version);
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
