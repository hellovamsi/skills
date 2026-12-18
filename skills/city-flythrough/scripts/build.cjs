'use strict';
const {file,read,gate} = require('./permissions.cjs');
const {dependency} = require('./tools.cjs');
const fs = require('node:fs');
const path = require('node:path');

async function bundle() {
  const dest = file('player.js',{fresh:true});
  const main = read('main.js',2**20);
  const three = dependency('three');
  const esbuild = require(dependency('esbuild'));
  const {outputFiles} = await esbuild.build({
    stdin:{contents:main,sourcefile:'main.js'}, bundle:true, platform:'browser',
    write:false,logLevel:'silent',tsconfigRaw:{},
    plugins:[{name:'project-inputs',setup(build) {
      // No project module resolution, dynamic filesystem globs or project plugins.
      build.onResolve({filter:/.*/}, args => {
        if (args.namespace === 'file' && args.importer.startsWith(three + path.sep) &&
            args.path.startsWith('./')) return;
        if (args.path === 'three') return {path:path.join(three,'build/three.module.js')};
        if (args.path === './scripts/flight.cjs') return {path:path.join(__dirname,'flight.cjs')};
        if (args.path === './city.json') return {path:'city',namespace:'validated'};
        throw Error('Unsupported import');
      });
      build.onLoad({filter:/.*/,namespace:'validated'}, () => ({
        contents:JSON.stringify(require('./validate-city.cjs').loadCity()),loader:'json'
      }));
    }}]
  });
  fs.writeFileSync(dest,outputFiles[0].contents,{flag:'wx'});
}
try { gate('bundle'); }
catch (error) { console.error(error.message); process.exit(1); }
bundle().catch(() => { console.error('Bundle failed. Check permissions, tools, imports and output name.'); process.exitCode = 1; });
