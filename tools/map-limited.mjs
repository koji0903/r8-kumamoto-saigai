// 取得完了順によって公開データの並びが変わらないようにする。
export async function mapLimited(items, limit, collect) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError("Invalid concurrency");
  const results = new Array(items.length);
  const pending = items.entries();
  async function worker() {
    for (const [index, item] of pending) results[index] = await collect(item);
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
