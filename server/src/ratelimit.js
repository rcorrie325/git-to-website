/**
 * Tiny in-memory fixed-window rate limiter (single process is all Encore runs).
 * limiter.hit(key) returns true if the request is allowed.
 */
export function createLimiter({ windowMs, max }) {
  const buckets = new Map();
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k);
  }, Math.min(windowMs, 60_000));
  sweep.unref();
  return {
    hit(key) {
      const now = Date.now();
      let b = buckets.get(key);
      if (!b || b.reset <= now) {
        b = { count: 0, reset: now + windowMs };
        buckets.set(key, b);
      }
      b.count += 1;
      return b.count <= max;
    },
    reset(key) { buckets.delete(key); },
  };
}

/** Express middleware: limit by keyFn(req); 429 when exceeded. */
export function limit(limiter, keyFn, message = 'Too many requests, please try again later.') {
  return (req, res, next) => {
    if (limiter.hit(keyFn(req))) return next();
    res.status(429).json({ error: message });
  };
}
