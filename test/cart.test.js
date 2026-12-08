const test = require('node:test');
const assert = require('node:assert/strict');
const { createCart, addItem, total, formatPrice, applyDiscount, shipping } = require('../cart');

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

test('WINTER10 takes 10% off, an empty cart stays $0.00 and no code changes nothing', () => {
  // AC-1: a $75.00 cart totals $67.50 after WINTER10
  const cart = addItem(createCart(), 'Scarf', 7500);
  applyDiscount(cart, 'WINTER10');
  assert.equal(total(cart), 6750);

  // AC-6: WINTER10 on an empty cart totals $0.00
  const empty = createCart();
  applyDiscount(empty, 'WINTER10');
  assert.equal(total(empty), 0);

  // AC-7: a $50.00 cart with no code totals $50.00
  const plain = addItem(createCart(), 'Hat', 5000);
  assert.equal(total(plain), 5000);
});

test('WINTER10 rounds the discount down to a whole cent', () => {
  // AC-2: a $19.99 cart (discount 199.9¢ → 199¢) totals $18.00
  const cart = addItem(createCart(), 'Socks', 1999);
  applyDiscount(cart, 'WINTER10');
  assert.equal(total(cart), 1800);
});

test('MINUS20 takes $20 off from $100 and nothing below', () => {
  // AC-3: a $100.00 cart totals $80.00, a $150.00 cart totals $130.00
  const hundred = addItem(createCart(), 'Jacket', 10000);
  applyDiscount(hundred, 'MINUS20');
  assert.equal(total(hundred), 8000);

  const hundredFifty = addItem(createCart(), 'Boots', 15000);
  applyDiscount(hundredFifty, 'MINUS20');
  assert.equal(total(hundredFifty), 13000);

  // AC-4: a $99.99 cart still totals $99.99, with no error
  const below = addItem(createCart(), 'Gloves', 9999);
  assert.doesNotThrow(() => applyDiscount(below, 'MINUS20'));
  assert.equal(total(below), 9999);
});

test('an unknown code fails with Unknown discount code and keeps the total', () => {
  // AC-5: SUMMER5 on a $50.00 cart raises the error and the cart still totals $50.00
  const cart = addItem(createCart(), 'Hat', 5000);
  assert.throws(() => applyDiscount(cart, 'SUMMER5'), { message: 'Unknown discount code' });
  assert.equal(total(cart), 5000);
});

test('a $20.00 order pays $5.99 shipping', () => {
  // AC-2: a $20.00 cart pays $5.99
  const cart = addItem(createCart(), 'Socks', 2000);
  assert.equal(shipping(cart), 599);
});

test('an $80.00 order ships free', () => {
  // AC-1: an $80.00 cart pays $0.00 shipping
  const cart = addItem(createCart(), 'Jacket', 8000);
  assert.equal(shipping(cart), 0);
});
