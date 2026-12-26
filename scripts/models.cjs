'use strict';
// モデルの取得と照合だけを行う。画像フォルダの中身は参照しない。
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const edits = require('./parser-edits.json');
const root = path.join(__dirname, '..');
const base = 'https://huggingface.co/smile-forge/real-esrgan-gfpgan-onnx/resolve/f19c6148e7624a4715961683460f3d0c45125edb/';
const models = [
  {
    name: 'yunet.onnx',
    url: 'https://media.githubusercontent.com/media/opencv/opencv_zoo/f12e12798e8314f7c074a6656816c048dcc95b7a/models/face_detection_yunet/face_detection_yunet_2023mar.onnx',
    hash: '8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4'
  },
  {
    name: 'parts.onnx',
    url: base + 'face-parser/face-parser.onnx?download=true',
    original: '4c077ff4bda61f4cdef6dde85e3ba9608257cf2fca4158a07b2f6433bb943dd7',
    hash: '900aad39b7940a13e941ab3a3ba4e26df42d669e7d95555e9d7553073c947db4'
  },
  {
    name: 'gf14.onnx',
    url: base + 'face-restorer/face-restorer.onnx?download=true',
    hash: '7a9701ddfdc728de5a7533e51279eb9a42ab75136a0b2c29ff36f8bede5eda9a'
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

// 元ファイルのハッシュ一致後に限り、二値化の手前の19分類のArgMaxを出力する。
function parseNet(input) {
  const chunks = [];
  let cursor = 0;
  for (const [start, end, replacement] of edits) {
    chunks.push(input.subarray(cursor, start), Buffer.from(replacement, 'base64'));
    cursor = end;
  }
  chunks.push(input.subarray(cursor));
  return Buffer.concat(chunks);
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
    if (model.original) {
      verify(temp, model.original);
      fs.writeFileSync(temp, parseNet(fs.readFileSync(temp)));
    }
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
