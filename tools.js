import { tool } from "@langchain/core/tools";
import { getMenu } from "./tools/menu.js";
import { getStock } from "./tools/stock.js";
import z from "zod";
import { searchPolicy } from "./rag/search.js";
import { graph } from "./langgraph/checkout-langraph.js";

export const menu = tool(() => getMenu(), {
  name: "getMenu",
  description:
    "Fetches the menu items from Saxena Eats Restaurant. Use this tool to get menu items, descriptions, prices, and item IDs.",
  schema: {},
});

export const stock = tool(({ itemId }) => getStock(itemId), {
  name: "getStock",
  description:
    "Fetches the stock information for a specific menu item from Saxena Eats Restaurant.",
  schema: z.object({
    itemId: z.string(),
  }),
});

export const policy = tool(async ({ query }) => await searchPolicy(query), {
  name: "searchPolicy",
  description:
    "Searches Saxena Eats policy documents for delivery minimums and fees, accepted payment methods, and opening hours. Use this for restaurant policy questions, not menu prices or stock availability. Returns up to two relevant policy passages.",
  schema: z.object({
    query: z.string(),
  }),
});

export const checkout = tool(
  async ({ itemId, quantity }) => await graph.invoke({ itemId, quantity }),
  {
    name: "checkout",
    description:
      "Checks out a Saxena Eats menu item by validating the item ID and positive whole-number quantity, checking menu availability and stock, then calculating the subtotal and delivery fee. Orders below ₹99 are rejected; delivery costs ₹40 for subtotals below ₹499 and is free for subtotals of ₹499 or more. Successful checkouts return the unit price, subtotal, delivery charge, total, and a generated order ID. Use this to calculate and validate a food order.",
    schema: z.object({
      itemId: z.number(),
      quantity: z.number(),
    }),
  },
);
