import { tool } from "@langchain/core/tools";
import { getMenu } from "./tools/menu.js";
import { getStock } from "./tools/stock.js";
import z from "zod";

export const menu = tool(
    ()=> getMenu(), {
        name: "getMenu",
        description: "Fetches the menu items from Saxena Eats Restaurant. Use this tool to get menu items, descriptions, prices, and item IDs.",
        schema: {}
    }
)

export const stock = tool(
    ({ itemId }) => getStock(itemId), {
        name: "getStock",
        description: "Fetches the stock information for a specific menu item from Saxena Eats Restaurant.",
        schema: z.object({
            itemId: z.string()
        })
    }
)