// Shopping cart. Prices are in cents, so the totals never suffer from float rounding.

function createCart() {
  return { items: [] };
}

function addItem(cart, name, priceCents, quantity = 1) {
  cart.items.push({ name, priceCents, quantity });
  return cart;
}

function subtotal(cart) {
  return cart.items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
}

function total(cart) {
  const sum = subtotal(cart);
  if (cart.discountCode === 'WINTER10') {
    return Math.max(0, sum - Math.floor(sum / 10));
  }
  if (cart.discountCode === 'MINUS20') {
    return Math.max(0, sum - (sum >= 10000 ? 2000 : 0));
  }
  return sum;
}

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

const DISCOUNT_CODES = ['WINTER10', 'MINUS20'];

function applyDiscount(cart, code) {
  if (!DISCOUNT_CODES.includes(code)) {
    throw new Error('Unknown discount code');
  }
  cart.discountCode = code;
  return cart;
}

function shipping(cart) {
  return subtotal(cart) > 5000 ? 0 : 599;
}

module.exports = { createCart, addItem, total, formatPrice, applyDiscount, shipping };
