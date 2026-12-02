'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, price, qty, hsn, gstRate) {
  return { name, sku: name.toUpperCase(), price, qty, hsn, gstRate };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: order #1001 mixed 5% and 12% items without a coupon',
    order: {
      id: 1001,
      coupon: '',
      items: [
        item('Rice', 640, 1, '1006', 5),
        item('Ghee', 450, 1, '0405', 12)
      ]
    },
    invoiceExpected: {
      subtotal: 1090,
      discount: 0,
      tax: 86,
      cgst: 43,
      sgst: 43,
      total: 1176,
      rows: [
        { name: 'Rice', sku: 'RICE', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 32 },
        { name: 'Ghee', sku: 'GHEE', hsn: '0405', qty: 1, price: 450, gstPercent: 12, line: 450, lineTax: 54 }
      ]
    },
    pricingExpected: { subtotal: 1090, discount: 0, taxable: 1090, tax: 86, cgst: 43, sgst: 43, total: 1176 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1002 SAVE10 uses the checkout discount and post-discount GST',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [item('Rice', 640, 1, '1006', 5)]
    },
    invoiceExpected: {
      subtotal: 640,
      discount: 64,
      tax: 28.8,
      cgst: 14.4,
      sgst: 14.4,
      total: 604.8,
      rows: [
        { name: 'Rice', sku: 'RICE', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 }
      ]
    },
    pricingExpected: { subtotal: 640, discount: 64, taxable: 576, tax: 28.8, cgst: 14.4, sgst: 14.4, total: 604.8 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1004 SAVE10 applies the configured ₹150 cap',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [item('Rice', 1120, 2, '1006', 5)]
    },
    invoiceExpected: {
      subtotal: 2240,
      discount: 150,
      tax: 104.5,
      cgst: 52.25,
      sgst: 52.25,
      total: 2194.5,
      rows: [
        { name: 'Rice', sku: 'RICE', hsn: '1006', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
      ]
    },
    pricingExpected: { subtotal: 2240, discount: 150, taxable: 2090, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1008 all 18% items without a coupon',
    order: {
      id: 1008,
      coupon: '',
      items: [
        item('Tea', 140, 1, '0902', 18),
        item('Syrup', 100, 1, '2106', 18)
      ]
    },
    invoiceExpected: {
      subtotal: 240,
      discount: 0,
      tax: 43.2,
      cgst: 21.6,
      sgst: 21.6,
      total: 283.2,
      rows: [
        { name: 'Tea', sku: 'TEA', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
        { name: 'Syrup', sku: 'SYRUP', hsn: '2106', qty: 1, price: 100, gstPercent: 18, line: 100, lineTax: 18 }
      ]
    },
    pricingExpected: { subtotal: 240, discount: 0, taxable: 240, tax: 43.2, cgst: 21.6, sgst: 21.6, total: 283.2 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(scenario.order);
    const checkoutFigures = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual(invoiceFigures, scenario.invoiceExpected);
    for (const [key, value] of Object.entries(scenario.pricingExpected)) {
      assert.equal(checkoutFigures[key], value, `checkout ${key}`);
    }
  });
}
