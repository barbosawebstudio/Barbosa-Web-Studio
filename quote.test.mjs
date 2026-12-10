import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateQuote } from './quote.mjs';

test('default starter package', () => assert.deepEqual(calculateQuote(), { upfront: 499, monthly: 49 }));
test('business package', () => assert.deepEqual(calculateQuote({plan:'business'}), { upfront:999, monthly:79 }));
test('premium with all extras', () => assert.deepEqual(calculateQuote({plan:'premium', pages:3, ordering:true, commerce:true, logo:true}), {upfront:3199,monthly:99}));
test('maximum page count', () => assert.equal(calculateQuote({pages:20}).upfront,2499));
test('invalid inputs rejected', () => { for (const pages of [-1,21,1.5,NaN]) assert.throws(() => calculateQuote({pages}), RangeError); assert.throws(() => calculateQuote({plan:'unknown'}),RangeError); });
