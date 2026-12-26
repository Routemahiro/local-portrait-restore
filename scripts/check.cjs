'use strict';
// 人物写真を用いずに、3モデルの読込・推論・出力型と形状をテストする。
const assert = require('node:assert/strict');
const { check } = require('./models.cjs');
const { input, detect, sharp } = require('../detect.cjs');
const { loadModels, infer, transform } = require('../align.cjs');

async function main() {
  check();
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
    const { face, mask } = await infer(models, gray);
    assert.equal(face.length, gray.length);
    assert.equal(mask.length, 512 * 512);
    assert(mask.every(v => v < 19));
    const other = await infer(models, gray, true);
    assert.equal(other.face.length, gray.length);
    assert.equal(other.mask, undefined);
  } finally {
    await models.close();
  }
  console.log('動作確認OK ' + process.platform + '/' + process.arch + ' Node ' + process.version);
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
