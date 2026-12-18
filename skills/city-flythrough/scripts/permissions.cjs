'use strict';
const fs = require('node:fs');
const path = require('node:path');

// Each run has one dedicated, user-selected project directory. Keep all I/O flat.
function file(name, {fresh = false, max = 1024 ** 3} = {}) {
  if (typeof name !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,119}$/.test(name) ||
      name.endsWith('.') || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(name))
    throw Error('Expected a plain project filename');
  const dest = path.resolve(name);
  const stat = fs.lstatSync(dest, {throwIfNoEntry:false});
  if (fresh) {
    if (stat) throw Error('Choose a fresh output directory or filename');
  } else if (!stat?.isFile() || stat.nlink !== 1 || stat.size > max) {
    throw Error('Expected a bounded, unlinked regular project file');
  }
  return dest;
}

function read(name, max) {
  const fd = fs.openSync(file(name,{max}), fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > max) throw Error('Unsafe input');
    return fs.readFileSync(fd,'utf8');
  } finally { fs.closeSync(fd); }
}

const providers = {
  maps:['api.openstreetmap.org','www.openstreetmap.org'],
  photos:['commons.wikimedia.org','upload.wikimedia.org'],
  music:['www.wikidata.org']
};
const switches = ['render','maps','photos','music','web'];
function policy(config = {}, grant) {
  const mode = Object.hasOwn(config ?? {},'mode') ? config.mode : 'local';
  if (!config || typeof config !== 'object' || Array.isArray(config) ||
      !['private','local','assisted','full'].includes(mode)) throw Error('Invalid mode');
  const online = ['assisted','full'].includes(mode) && grant === mode;
  const caps = {render:mode !== 'private', maps:online, photos:online, music:online,
                web:online && mode === 'full'};
  for (const [k,v] of Object.entries(config)) {
    if (k === 'mode') continue;
    if (!switches.includes(k) || v !== false) throw Error('Only false overrides are allowed');
    caps[k] = false;
  }
  return Object.freeze({mode,...caps});
}

function current() {
  const present = fs.lstatSync('security.json',{throwIfNoEntry:false});
  let config = {};
  try { if (present) config = JSON.parse(read('security.json',2048)); }
  catch { throw Error('Invalid settings'); }
  return policy(config, process.env.CITY_RESEARCH);
}

function researchRules(p) {
  const enabled = Object.keys(providers).filter(k => p[k]);
  if (!enabled.length) throw Error('Research is disabled or lacks a matching run grant');
  return Object.fromEntries(enabled.map(k => [k, p.web ? 'public-https' : providers[k]]));
}

function authorizeSource(p, category, address) {
  if (!Object.hasOwn(providers,category) || !p[category]) throw Error('Category disabled');
  if (typeof address !== 'string' || address.length > 2048) throw Error('Invalid address');
  let url;
  try { url = new URL(address); } catch { throw Error('Invalid address'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      !url.hostname.includes('.') || /^[\d.]+$/.test(url.hostname) ||
      /\.(local|internal|localhost)$/.test(url.hostname) ||
      (!p.web && !providers[category].includes(url.hostname)))
    throw Error('Disallowed research source');
  // The host proxy must also enforce public DNS/IP and redirect restrictions.
  return url.hostname;
}

function gate(action) {
  const p = current();
  if (!p.render) throw Error('Execution disabled for this project');
  const city = Boolean(fs.lstatSync('city.json',{throwIfNoEntry:false}));
  if (city || ['assisted','full'].includes(p.mode)) require('./validate-city.cjs').loadCity();
  console.error(JSON.stringify({action,mode:p.mode,network:false,cityValidated:city}));
  return p;
}

if (require.main === module) {
  try {
    const [cmd,category,address,...extra] = process.argv.slice(2);
    const p = current();
    if (cmd === 'source' && address && !extra.length)
      console.log(JSON.stringify({category,host:authorizeSource(p,category,address)}));
    else if (cmd === 'research' && !category) console.log(JSON.stringify(researchRules(p)));
    else if (!cmd) console.log(JSON.stringify(p));
    else throw Error('Expected research, source CATEGORY URL, or no arguments');
  } catch (e) { console.error(e instanceof SyntaxError ? 'Invalid settings' : e.message); process.exitCode = 1; }
}
module.exports = {policy,current,gate,researchRules,authorizeSource,file,read};
