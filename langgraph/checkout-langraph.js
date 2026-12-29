import { StateSchema, START, END, StateGraph } from "@langchain/langgraph";
import { z } from "zod";
import { delivery, lookup, subtotal, validate } from "./store.js";

const State = new StateSchema({
  itemId: z.number(),
  quantity: z.number(),
  unitPrice: z.number().optional(),
  subTotal: z.number().optional(),
  deliveryCharges: z.number().optional(),
  totalAmount: z.number().optional(),
  orderId: z.string().optional(),
  reason: z.string().optional(),
});

export const graph = new StateGraph(State)
  .addNode("validate", validate)
  .addNode("lookup", lookup)
  .addNode("subtotal", subtotal)
  .addNode("delivery", delivery)
  .addEdge(START, "validate")
  .addConditionalEdges("validate", (state) => (state.reason ? END : "lookup"))
  .addConditionalEdges("lookup", (state) => (state.reason ? END : "subtotal"))
  .addEdge("subtotal", "delivery")
  .addEdge("delivery", END)
  .compile();
