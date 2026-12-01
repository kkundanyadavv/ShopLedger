'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

// These in-memory line items mirror the stored orders: HSN is persisted, and
// gstRate is supplied so both calculators receive the rate field they support.
const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 mixed 18% and 5% lines without coupon',
    coupon: '',
    items: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', price: 140, qty: 2, gstRate: 18 },
      { id: 2, name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', hsn: '0713', price: 165, qty: 2, gstRate: 5 }
    ],
    invoiceFigures: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9 },
    invoiceRates: [18, 5],
    checkout: { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1002 SAVE10 matches checkout discount and GST',
    coupon: 'SAVE10',
    items: [
      { id: 1, name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', price: 640, qty: 1, gstRate: 5 },
      { id: 4, name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', hsn: '1512', price: 190, qty: 2, gstRate: 5 }
    ],
    invoiceFigures: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 },
    invoiceRates: [5, 5],
    checkout: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1004 SAVE10 respects ₹150 cap before tax',
    coupon: 'SAVE10',
    items: [
      { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508', price: 1120, qty: 2, gstRate: 5 }
    ],
    invoiceFigures: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 },
    invoiceRates: [5],
    checkout: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 all 18% lines without coupon',
    coupon: '',
    items: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', price: 140, qty: 1, gstRate: 18 },
      { id: 12, name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', hsn: '2106', price: 180, qty: 2, gstRate: 18 }
    ],
    invoiceFigures: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 },
    invoiceRates: [18, 18],
    checkout: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const order = { items: scenario.items, coupon: scenario.coupon };
    const invoiceResult = invoice.computeInvoiceFigures(order);
    const checkoutResult = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceResult.subtotal,
        discount: invoiceResult.discount,
        tax: invoiceResult.tax,
        cgst: invoiceResult.cgst,
        sgst: invoiceResult.sgst,
        total: invoiceResult.total
      },
      scenario.invoiceFigures
    );
    assert.deepEqual(invoiceResult.rows.map((row) => row.gstPercent), scenario.invoiceRates);
    assert.deepEqual(
      {
        subtotal: checkoutResult.subtotal,
        discount: checkoutResult.discount,
        tax: checkoutResult.tax,
        total: checkoutResult.total
      },
      scenario.checkout
    );
  });
}

test('Invoice matches checkout totals, coupon cap, and per-line HSN GST', () => {
  for (const scenario of cases) {
    const order = { items: scenario.items, coupon: scenario.coupon };
    const invoiceResult = invoice.computeInvoiceFigures(order);
    const checkoutResult = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceResult.subtotal,
        discount: invoiceResult.discount,
        tax: invoiceResult.tax,
        cgst: invoiceResult.cgst,
        sgst: invoiceResult.sgst,
        total: invoiceResult.total
      },
      {
        subtotal: checkoutResult.subtotal,
        discount: checkoutResult.discount,
        tax: checkoutResult.tax,
        cgst: checkoutResult.cgst,
        sgst: checkoutResult.sgst,
        total: checkoutResult.total
      },
      scenario.name
    );
    assert.deepEqual(
      invoiceResult.rows.map((row) => ({ gstPercent: row.gstPercent, lineTax: row.lineTax })),
      checkoutResult.lines.map((line) => ({ gstPercent: line.gstPercent, lineTax: line.tax })),
      scenario.name
    );
  }
});
