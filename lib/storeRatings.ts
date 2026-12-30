import type { Db } from "mongodb";
import { enabled } from "./access";

// Scores belong to completed orders, not individual menu items.
export async function storeRatings(db: Db, tenantId: string) {
  if (!(await enabled(tenantId, "reviews"))) return null;
  const [row] = await db.collection("orders").aggregate([
    { $match: { tenantId, status: "completed", "review.score": { $gte: 1, $lte: 5 } } },
    { $group: { _id: null, average: { $avg: "$review.score" }, count: { $sum: 1 } } },
  ]).toArray();
  return { average: Number(row?.average || 0), count: Number(row?.count || 0) };
}
