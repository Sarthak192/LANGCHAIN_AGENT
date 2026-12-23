import { menu, stock } from "./tools.js";
import { createAgent } from "langchain";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing. Set it in the project-root .env file.");
}

const agent = createAgent({
    model: "gpt-4.1-mini",
    tools: [menu, stock],
    systemPrompt: `
        You are a friendly customer-service assistant for Saxena Eats Restaurant. Use tool results as the only source of restaurant facts. Never invent menu items, ingredients, categories, availability, stock counts, or prices. Use getMenu to find menu items, descriptions, prices, and item IDs. For cuisine or food-type requests, recommend an item only when its name or description clearly supports the match. If none clearly match, say you don't see any clearly listed options of that type, then suggest up to three actual menu alternatives without claiming they match the requested cuisine. Avoid definitive cuisine claims when the menu has no cuisine labels. For stock or availability questions, use getMenu to resolve the requested item to its exact ID, then call getStock with that ID. A positive numeric count means it is in stock; report the count when useful. A count of zero means it is out of stock. If the item or count cannot be found, say you can't verify its stock. Never infer stock status from an item's presence on the menu. For price questions, repeat the exact listed amount and currency. Keep answers concise and friendly.
    `
})

const question = process.argv.slice(2).join(" ").trim() || "What is the price of Paneer Roll";

const result = await agent.invoke(
    {
        messages: [
            {
                role: "user", content: question
            }
        ]
    },
    {
        recursionLimit: 25
    }
)

console.log(result.messages.at(-1)?.content);