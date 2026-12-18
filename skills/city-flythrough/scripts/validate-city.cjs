'use strict';
const {read} = require('./permissions.cjs');
const schema = require('../schemas/city.schema.json');

// Use exactly the closed subset in the shipped schema. Never load a supplied
// schema, copy unknown fields or echo untrusted input into the agent's context.
function validate(value, rule = schema) {
  function reject() { throw Error('Invalid city data'); }
  if (Object.hasOwn(rule,'const')) return value === rule.const ? value : reject();
  if (rule.enum) return rule.enum.includes(value) ? value : reject();
  if (rule.type === 'object') {
    if (!value || Object.getPrototypeOf(value) !== Object.prototype ||
        Object.keys(value).length !== rule.required.length) reject();
    return Object.fromEntries(rule.required.map(k => {
      if (!Object.hasOwn(value,k)) reject();
      return [k,validate(value[k],rule.properties[k])];
    }));
  }
  if (rule.type === 'array') {
    if (!Array.isArray(value) || value.length < rule.minItems || value.length > rule.maxItems) reject();
    return value.map(v => validate(v,rule.items));
  }
  if ((rule.type === 'integer' ? Number.isInteger(value) :
      rule.type === 'number' && Number.isFinite(value)) &&
      value >= rule.minimum && value <= rule.maximum) return value;
  reject();
}

function loadCity() {
  try { return validate(JSON.parse(read('city.json',65536))); }
  catch { throw Error('Invalid city.json. Check the local schema and size limit.'); }
}
module.exports = {validate, loadCity};
if (require.main === module) {
  try { console.log(JSON.stringify(loadCity())); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
