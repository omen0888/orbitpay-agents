'use strict';
const assert = require('assert');
const { jobHash } = require('../src/orbitpay');
assert.strictEqual(jobHash('job').length, 32);
assert.deepStrictEqual(jobHash('job'), jobHash('job'));
assert.notDeepStrictEqual(jobHash('job'), jobHash('other'));
console.log('smoke test ok');
