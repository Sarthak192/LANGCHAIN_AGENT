import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { collection, createEmbeddings, dimension, quadrant } from "./store.js";

const files = [
  { id: 1, name: "../docs/delivery.md" },
  { id: 2, name: "../docs/payment.md" },
  { id: 3, name: "../docs/timings.md" },
];

const data = [];
for (const file of files) {
  const filePath = fileURLToPath(new URL(file.name, import.meta.url));
  const text = await readFile(filePath, "utf-8");
  data.push(text.trim());
}

const { exists } = await quadrant.collectionExists(collection);
if (!exists) {
  await quadrant.createCollection(collection, {
    vectors: {
      size: dimension,
      distance: "Cosine",
    },
  });
}

const vector = await createEmbeddings(data);

const points = files.map((f, i) => ({
  id: f.id,
  vector: vector[i],
  payload: {
    id: `${f.id} - ${f.name}`,
    text: data[i],
  },
}));

await quadrant.upsert(collection, {
  points,
  wait: true,
});
