'use strict';
// Optional integration tests with an existing pinned CITY_TOOLS installation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const {join} = require('node:path');
const {tmpdir} = require('node:os');
const {execFile} = require('node:child_process');
const run = require('node:util').promisify(execFile);
const root = join(__dirname,'../skills/city-flythrough');
const scripts = join(root,'scripts');

test('offline page draws real frames but cannot read the network or other project scripts', async t => {
  const dir = fs.mkdtempSync(join(tmpdir(),'flight-browser-'));
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
  let hits = 0;
  const server = http.createServer((req,res) => { hits++; res.end('unexpected'); });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:'+server.address().port+'/probe';
  fs.writeFileSync(join(dir,'index.html'),'<script src="player.js"></script>');
  const player = join(dir,'player.js');
  fs.writeFileSync(player,`
    (async () => {
      if (navigator.onLine) throw Error('Expected offline browser');
      const blocked = await fetch('${url}',{mode:'no-cors'}).then(()=>false,()=>true);
      if (!blocked) throw Error('Unexpected access');
      const canvas = document.createElement('canvas');
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      window.drawFlight = () => canvas;
    })();
  `);
  const preview = name => run(process.execPath,[join(scripts,'render.cjs'),'vertical',
    'preview','index.html',name,'--seconds','20'],{cwd:dir,timeout:60000});
  await preview('stills');
  assert.equal(fs.readdirSync(join(dir,'stills')).length,18);
  assert.equal(hits,0);
  fs.writeFileSync(join(dir,'index.html'),'<script src="other.js"></script>');
  fs.writeFileSync(join(dir,'other.js'),fs.readFileSync(player));
  await assert.rejects(preview('other'),/unauthorized request/);
  assert.equal(fs.existsSync(join(dir,'other')),false);
});

test('bundle accepts validated data and rejects project packages and relative file imports',async t=>{
  const dir = fs.mkdtempSync(join(tmpdir(),'flight-build-'));
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
  const bundle = source => {
    fs.writeFileSync(join(dir,'main.js'),source);
    return run(process.execPath,[join(scripts,'build.cjs')],{cwd:dir,timeout:10000});
  };
  fs.writeFileSync(join(dir,'other.js'),'export const n = 1;');
  await assert.rejects(bundle("import './other.js';"),/Bundle failed/);
  await assert.rejects(bundle("import 'node:fs';"),/Bundle failed/);
  fs.copyFileSync(join(root,'assets/city.example.json'),join(dir,'city.json'));
  await bundle("import city from './city.json'; window.sceneData = city;");
  assert.match(fs.readFileSync(join(dir,'player.js'),'utf8'),/landmarks/);
});
