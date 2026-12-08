// Adds two products to a cart and prints the bill, under the homepage banner.
const { createCart, addItem, total, formatPrice, shipping } = require('./cart');

const cart = createCart();
addItem(cart, 'T-shirt', 2500);
addItem(cart, 'Mug', 1250, 2);

console.log('*** Free shipping on orders from $50! ***');
console.log();
for (const item of cart.items) {
  const line = `${item.quantity} x ${item.name} (${formatPrice(item.priceCents)})`;
  console.log(`${line.padEnd(22)} ${formatPrice(item.priceCents * item.quantity)}`);
}
console.log(`${'Total'.padEnd(22)} ${formatPrice(total(cart))}`);
console.log(`${'Shipping'.padEnd(22)} ${formatPrice(shipping(cart))}`);
console.log(`${'To pay'.padEnd(22)} ${formatPrice(total(cart) + shipping(cart))}`);
