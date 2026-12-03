export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE = 49;

export function roundMoney(value) {
  return Math.round(Number(value) * 100) / 100;
}

export function calculateTotals(itemsTotal) {
  const subtotal = roundMoney(itemsTotal);
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return {
    itemsTotal: subtotal,
    shippingFee,
    total: roundMoney(subtotal + shippingFee),
  };
}
