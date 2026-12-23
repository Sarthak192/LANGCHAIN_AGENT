import { modelWithTools } from "./model.js";
import { menu, stock } from "./tools.js";

const question = process.argv.slice(2).join(" ").trim() || "What is the price of Paneer Roll";

const messages = [
  {
    role: "system",
    content: `
        You are a friendly customer-service assistant for Saxena Eats Restaurant. Use tool results as the only source of restaurant facts. Never invent menu items, ingredients, categories, availability, stock counts, or prices. Use getMenu to find menu items, descriptions, prices, and item IDs. For cuisine or food-type requests, recommend an item only when its name or description clearly supports the match. If none clearly match, say you don't see any clearly listed options of that type, then suggest up to three actual menu alternatives without claiming they match the requested cuisine. Avoid definitive cuisine claims when the menu has no cuisine labels. For stock or availability questions, use getMenu to resolve the requested item to its exact ID, then call getStock with that ID. A positive numeric count means it is in stock; report the count when useful. A count of zero means it is out of stock. If the item or count cannot be found, say you can't verify its stock. Never infer stock status from an item's presence on the menu. For price questions, repeat the exact listed amount and currency. Keep answers concise and friendly.
    `
  },
  {
    role: "user",
    content: question
  }
]

const result = await modelWithTools.invoke(messages);

const toolRequired = result.tool_calls;

async function runTool(call){
  if(call.name === 'getMenu'){
    return menu.invoke(call)
  } else if(call.name === 'getStock'){
    return stock.invoke(call)
  }
}

if(toolRequired.length === 0){
  console.log(result.content);
} else{
  const toolResult = await runTool(toolRequired[0])
  const res = await modelWithTools.invoke([...messages, result, toolResult]);
  console.log(res.content);
}