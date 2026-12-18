'use strict';
const fs = require('node:fs');
const path = require('node:path');
const versions = require('../assets/toolchain/package.json').dependencies;

function outsideProject(filename) {
  const resolved = fs.realpathSync(filename);
  const rel = path.relative(fs.realpathSync(process.cwd()),resolved);
  if (!(rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel)))
    throw Error('Tools must be installed outside the project');
  return resolved;
}

function dependency(name) {
  const dir = process.env.CITY_TOOLS;
  if (!dir || !path.isAbsolute(dir) || !Object.hasOwn(versions,name))
    throw Error('Set CITY_TOOLS to the absolute path of the preinstalled toolchain');
  const root = outsideProject(path.join(dir,'node_modules',name));
  const pkg = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
  if (pkg.name !== name || pkg.version !== versions[name]) throw Error('Tool version mismatch');
  return root;
}

function binary(name) {
  const dirs = process.env.CITY_FFMPEG_DIR ? [process.env.CITY_FFMPEG_DIR] :
    ['/usr/bin','/usr/local/bin','/opt/homebrew/bin'];
  for (const dir of dirs) {
    if (!path.isAbsolute(dir)) throw Error('Expected absolute tool directory');
    const bin = path.join(dir,name + (process.platform === 'win32' ? '.exe' : ''));
    if (fs.existsSync(bin)) return outsideProject(bin);
  }
  throw Error('Missing media tools. Set CITY_FFMPEG_DIR to their trusted directory');
}

function childEnv() {
  const keys = ['HOME','TMPDIR','TEMP','TMP','SystemRoot','LOCALAPPDATA','LANG','DISPLAY',
    'XDG_RUNTIME_DIR','PLAYWRIGHT_BROWSERS_PATH'];
  return Object.fromEntries(keys.filter(k=>process.env[k]).map(k=>[k,process.env[k]]));
}
module.exports = {dependency,binary,childEnv};
