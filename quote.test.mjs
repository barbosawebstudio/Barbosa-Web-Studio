import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateQuote } from './quote.mjs';

test('default starter package', () => assert.deepEqual(calculateQuote(), { upfront: 499, monthly: 49 }));
test('business package', () => assert.deepEqual(calculateQuote({plan:'business'}), { upfront:999, monthly:79 }));
test('premium with all extras', () => assert.deepEqual(calculateQuote({plan:'premium', pages:3, ordering:true, commerce:true, logo:true}), {upfront:3199,monthly:99}));
test('maximum page count', () => assert.equal(calculateQuote({pages:20}).upfront,2499));
test('invalid inputs rejected', () => { for (const pages of [-1,21,1.5,NaN]) assert.throws(() => calculateQuote({pages}), RangeError); assert.throws(() => calculateQuote({plan:'unknown'}),RangeError); });

test('all 504 valid package and add-on combinations', () => {
  const expected = {starter:[499,49],business:[999,79],premium:[1999,99]};
  for (const [plan,[base,monthly]] of Object.entries(expected)) {
    for (let pages=0;pages<=20;pages++) {
      for (let mask=0;mask<8;mask++) {
        const ordering=Boolean(mask&1), commerce=Boolean(mask&2), logo=Boolean(mask&4);
        assert.deepEqual(calculateQuote({plan,pages,ordering,commerce,logo}), {
          upfront:base+100*pages+(ordering?250:0)+(commerce?500:0)+(logo?150:0),monthly
        });
      }
    }
  }
});
