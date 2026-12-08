const test = require('node:test');
const assert = require('node:assert/strict');
const { createCart, addItem, total, formatPrice } = require('../cart');

test('an empty cart totals $0.00', () => {
  assert.equal(total(createCart()), 0);
});

test('total adds price times quantity of every item', () => {
  const cart = createCart();
  addItem(cart, 'T-shirt', 2500);
  addItem(cart, 'Mug', 1250, 2);
  assert.equal(total(cart), 5000);
});

test('quantity defaults to 1', () => {
  const cart = addItem(createCart(), 'Mug', 1250);
  assert.equal(cart.items[0].quantity, 1);
});

test('formatPrice shows dollars with two decimals', () => {
  assert.equal(formatPrice(5000), '$50.00');
  assert.equal(formatPrice(1999), '$19.99');
  assert.equal(formatPrice(5), '$0.05');
});
