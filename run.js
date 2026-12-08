// Adds two products to a cart and prints the total.
const { createCart, addItem, total, formatPrice } = require('./cart');

const cart = createCart();
addItem(cart, 'T-shirt', 2500);
addItem(cart, 'Mug', 1250, 2);

for (const item of cart.items) {
  const line = `${item.quantity} x ${item.name} (${formatPrice(item.priceCents)})`;
  console.log(`${line.padEnd(22)} ${formatPrice(item.priceCents * item.quantity)}`);
}
console.log(`${'Total'.padEnd(22)} ${formatPrice(total(cart))}`);
