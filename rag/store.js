import OpenAI from "openai";
import { QdrantClient } from "@qdrant/js-client-rest";
import dotenv from "dotenv";

dotenv.config();
const openai = new OpenAI();

export const collection = "sarthak-eats";
export const dimension = 1536;

export const quadrant = new QdrantClient({
  url: process.env.QDRANT_HOST,
  apiKey: process.env.QDRANT_API_KEY,
});

export async function createEmbeddings(chunks) {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: chunks,
    dimension,
    encoding_format: "float",
  });
  return response.data.map((i) => i.embedding);
}
