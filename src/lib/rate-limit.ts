type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

/** Small in-memory limiter; sufficient for a single-instance demo deployment. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  // Bound memory: prune expired buckets once the map grows past a sane size.
  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey)
    }
    while (buckets.size > 5000) {
      const oldest = buckets.keys().next().value
      if (oldest === undefined) break
      buckets.delete(oldest)
    }
  }
  const current = buckets.get(key)
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (current.count >= limit) return false
  current.count += 1
  return true
}
