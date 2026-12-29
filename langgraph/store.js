import { getMenu } from "../tools/menu.js";
import { getStock } from "../tools/stock.js";

export function validate({ itemId, quantity }) {
  if (!itemId) return { reason: "Choose an item" };
  if (!Number.isInteger(quantity) || quantity < 1)
    return { reason: "Quantity should be a positive whole number" };
  return {};
}

export async function lookup({ itemId, quantity }) {
  const menu = await getMenu();
  const itemExist = menu.find((m) => m.id === itemId);
  if (!itemExist) return { reason: "Choose correct item" };
  const unitPrice = itemExist.price;
  const stock = await getStock(itemId);
  if (stock < 0) {
    return { reason: "Stock is empty" };
  }
  if (stock < quantity) {
    return { reason: `Only ${stock} left in stock` };
  }
  return {
    unitPrice,
  };
}

export function subtotal({ unitPrice, quantity }) {
  return {
    subTotal: unitPrice * quantity,
  };
}

export function delivery({ subTotal }) {
  let deliveryCharges = 0;
  if (subTotal < 99) {
    return { reason: "Minimum food subTotal should be 99 for delivery" };
  }
  if (subTotal < 499) {
    deliveryCharges = 40;
  }
  return {
    deliveryCharges,
    totalAmount: subTotal + deliveryCharges,
    orderId: crypto.randomUUID(),
  };
}
