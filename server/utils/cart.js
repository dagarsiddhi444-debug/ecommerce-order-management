import Cart from '../models/Cart.js';
import { calculateTotals, roundMoney } from './pricing.js';

export async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

export async function populateCart(cart) {
  await cart.populate({
    path: 'items.product',
    select: 'name slug price images stock isActive',
  });
  cart.items = cart.items.filter(
    (item) => item.product && item.product.isActive
  );
  return cart;
}

export function buildCartPayload(cart) {
  const items = cart.items.map((item) => ({
    product: item.product,
    quantity: item.quantity,
    lineTotal: roundMoney(item.product.price * item.quantity),
  }));
  const itemsTotal = roundMoney(
    items.reduce((sum, item) => sum + item.lineTotal, 0)
  );
  const totals = calculateTotals(itemsTotal);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, ...totals, itemCount };
}
