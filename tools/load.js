// src/ をまとめて Node の中で動かし、Z を返す。何も渡さなければ、画面を使わないルール一式（src/rules.ts）
const vm = require('vm'),
  path = require('path');
const { bundle } = require('./bundle');
module.exports = (names = ['rules'], extra = {}) => {
  const ctx = vm.createContext({
    console,
    Math,
    performance,
    setTimeout,
    clearTimeout,
    Uint8Array,
    Uint32Array,
    Float32Array,
    Uint16Array,
    Int8Array,
    Int16Array,
    Map,
    Set,
    ...extra,
  });
  const code = bundle({
    stdin: {
      contents: names.map((n) => `export * from './${n}';`).join('\n'),
      resolveDir: path.join(__dirname, '..', 'src'),
    },
  });
  vm.runInContext(code, ctx, { filename: names.join('+') + '.js' });
  if (process.env.PATCH && names.includes('rules'))
    vm.runInContext('(()=>{const G=Z.G,PC=Z.PC,FA=Z.FA,FT=Z.FT;' + process.env.PATCH + '})()', ctx);
  return vm.runInContext('Z', ctx);
};
