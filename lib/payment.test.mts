import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emiTag, paidWith } from './payment.ts';

test('EMI instalments read as card, whatever was stored', () => {
  assert.equal(paidWith({ isEmi: true, paymentMethod: 'UPI' }), 'Card');
  assert.equal(paidWith({ isEmi: false, paymentMethod: 'Cash' }), 'Cash');
  assert.equal(paidWith({ isEmi: false }), 'UPI');
});

test('EMI tag', () => {
  assert.equal(
    emiTag({ isEmi: true, emiDetails: { installmentIndex: 2, totalTenure: 6 } }),
    'EMI 2/6',
  );
  assert.equal(emiTag({ isEmi: true }), 'EMI');
  assert.equal(emiTag({ isEmi: false }), null);
});
