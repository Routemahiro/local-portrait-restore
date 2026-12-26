'use strict';
// モデルの取得と照合だけを行う。画像フォルダの中身は参照しない。
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..');
const models = [
  {
    name: 'yunet.onnx',
    url: 'https://media.githubusercontent.com/media/opencv/opencv_zoo/f12e12798e8314f7c074a6656816c048dcc95b7a/models/face_detection_yunet/face_detection_yunet_2023mar.onnx',
    hash: '8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4'
  },
  {
    name: '4xFaceUpSharpLDAT.onnx',
    url: 'https://github.com/Phhofm/models/releases/download/4xFaceUpDAT_Series/4xFaceUpSharpLDAT_fp32_opset17.onnx',
    hash: 'e5ddc42ef8c46b5346f3529c28f37b57219497ad5619f747e883acac5476f75e'
  }
];

function verify(file, expected) {
  const hash = createHash('sha256');
  const block = Buffer.alloc(1024 * 1024);
  const fd = fs.openSync(file, 'r');
  try {
    let n;
    while ((n = fs.readSync(fd, block, 0, block.length, null))) hash.update(block.subarray(0, n));
  } finally {
    fs.closeSync(fd);
  }
  if (hash.digest('hex') !== expected) throw Error(path.basename(file) + ' のSHA-256が一致しません。ファイルの入手元を確認してください。');
}

function download(model, target) {
  console.log('取得中 ' + model.name);
  const dir = fs.mkdtempSync(path.join(root, '.model-'));
  const temp = path.join(dir, model.name);
  try {
    execFileSync(process.platform === 'win32' ? 'curl.exe' : 'curl', [
      '-q', '--fail', '--silent', '--show-error', '--location', '--proto', '=https',
      '--retry', '3', '--connect-timeout', '30', '--output', temp, model.url
    ], { stdio: 'inherit' });
    verify(temp, model.hash);
    fs.copyFileSync(temp, target, fs.constants.COPYFILE_EXCL);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function check(setup = false) {
  for (const model of models) {
    const target = path.join(root, model.name);
    if (!fs.existsSync(target)) {
      if (!setup) throw Error(model.name + ' がありません。npm run setup を実行してください。');
      download(model, target);
    }
    verify(target, model.hash);
    console.log('照合OK ' + model.name);
  }
  if (setup) for (const name of ['input', 'output']) fs.mkdirSync(path.join(root, name), { recursive: true });
}

module.exports = { check };
if (require.main === module) {
  try { check(process.argv.includes('--setup')); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
