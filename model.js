import { ChatOpenAI } from "@langchain/openai";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import {menu, stock} from "./tools.js";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing. Set it in the project-root .env file.");
}

export const model = new ChatOpenAI({ model: "gpt-5.4-mini" });

export const modelWithTools = model.bindTools([menu, stock]);