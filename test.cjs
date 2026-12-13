const assert=require('node:assert/strict'),lib=require('./analyze.js'),analyze=lib.analyze||lib;
const a=analyze('ThinkPad T14 Gen 2, i5-1135G7, 16GB RAM, 512GB SSD. Battery lasts an hour. No charger. $240 firm.');
assert.equal(a.price,240);assert.equal(a.specs.filter(x=>x.value).length,6);assert.match(a.message,/charger/i);assert.ok(a.flags.length>=2);
assert.ok(analyze('MacBook Air M1 Activation locked. $230').flags.some(x=>x.severity==='stop'));
assert.ok(!analyze('MacBook Air M2, no activation lock. No deposit.').flags.some(x=>x.severity==='stop'));
assert.ok(analyze('Dell Latitude $300. Deposit required before pickup.').flags.some(x=>x.severity==='stop'));
assert.equal(analyze('Laptop for sale, price negotiable').price,null);
console.log('Example, ownership, negations, deposits and missing price checks passed.');
