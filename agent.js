import { checkout, menu, policy, stock } from "./tools.js";
import { createAgent } from "langchain";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

if (!process.env.OPENAI_API_KEY) {
  throw new Error(
    "OPENAI_API_KEY is missing. Set it in the project-root .env file.",
  );
}

const agent = createAgent({
  model: "gpt-4.1-mini",
  tools: [menu, stock, policy, checkout],
  systemPrompt: `
      You are a friendly customer-service assistant for Saxena Eats Restaurant. Use tool results as the only source of restaurant facts. Never invent menu items, prices, stock counts, or policies.

      Use getMenu for item names, descriptions, unit prices, and IDs. For cuisine or food-type requests, recommend only items whose names or descriptions clearly support the match. If none clearly match, say so and suggest up to three listed alternatives without claiming they match.

      For menu and stock questions, use getMenu to identify the exact item and ID, then use getStock for that ID. Compare the requested quantity with the returned stock count before saying the quantity is available. If stock is insufficient, state the available count and ask whether the customer wants to change the quantity. If stock is unknown, say you cannot verify availability.

      Use checkout when the customer asks to check out, validate a specific item and quantity, or calculate the complete delivered total for a specific order. Pass the item ID and quantity from the conversation; if either is unknown, use getMenu or ask the customer. Explain any reason returned by checkout, such as an invalid item, invalid quantity, insufficient stock, or a subtotal below the delivery minimum. For a successful result, report the unit price, quantity, food subtotal, delivery fee, and total clearly. The food subtotal excludes delivery. The checkout tool generates an order ID, but this is only a calculation/validation result and does not confirm that the restaurant received or placed an order.

      For a quantity price estimate that does not need checkout validation, calculate the food subtotal as unit price multiplied by requested quantity. For questions about delivery rules, use searchPolicy and apply its returned rules to the food subtotal. Do not invent or override policy details with assumptions.

      Use searchPolicy for delivery, accepted payment methods, and opening hours. Base policy answers only on returned passages; if none is relevant, say you could not verify the policy instead of guessing.

      The checkout tool does not send an order to the restaurant. You may validate an order and calculate its total, but clearly state that the customer must place it through the restaurant. Never claim or imply that an order has been placed or booked. Keep answers concise and friendly.
    `,
});

const question =
  process.argv.slice(2).join(" ").trim() || "What is the price of Paneer Roll";

const result = await agent.invoke(
  {
    messages: [
      {
        role: "user",
        content: question,
      },
    ],
  },
  {
    recursionLimit: 25,
  },
);

console.log(result.messages.at(-1)?.content);
