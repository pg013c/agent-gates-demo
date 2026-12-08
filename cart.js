// Shopping cart. Prices are in cents, so the totals never suffer from float rounding.

function createCart() {
  return { items: [] };
}

function addItem(cart, name, priceCents, quantity = 1) {
  cart.items.push({ name, priceCents, quantity });
  return cart;
}

function total(cart) {
  return cart.items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
}

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function applyDiscount(cart, code) {
  throw new Error('not implemented');
}

module.exports = { createCart, addItem, total, formatPrice, applyDiscount };
