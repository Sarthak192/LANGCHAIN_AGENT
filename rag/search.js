import { collection, createEmbeddings, quadrant } from "./store.js";

export async function searchPolicy(query) {
  console.log("Fetching Policies...");
  const [vector] = await createEmbeddings([query]);
  const response = await quadrant.query(collection, {
    query: vector,
    limit: 2,
    with_payload: true,
  });
  return response.points.map((p) => p.payload);
}
