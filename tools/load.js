// load the game's classic scripts into one node context and return Z
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
module.exports = (files, extra = {}) => {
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
  for (const f of files) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx, { filename: f });
  }
  if (process.env.PATCH && files.includes('sim.js'))
    vm.runInContext('(()=>{const G=Z.G,PC=Z.PC,FA=Z.FA,FT=Z.FT;' + process.env.PATCH + '})()', ctx);
  return vm.runInContext('Z', ctx);
};
