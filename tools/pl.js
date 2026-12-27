const http = require('http');
const [, , port, ...a] = process.argv;
const r = http.request({ port: +port, method: 'POST', agent: false }, (s) => {
  let d = '';
  s.on('data', (c) => (d += c));
  s.on('end', () => console.log(d));
});
r.on('error', (e) => console.log('ERR', e.message));
r.end(a.join(' '));
