type RedisEnvelope<T> = { value: T };

const redisConfig = () => ({
  url: process.env.UPSTASH_REDIS_REST_URL?.replace(/\\/$/, ""),
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export async function redisGet<T>(key: string): Promise<T | null> {
  const { url, token } = redisConfig();
  if (!url || !token) return null;
  try {
    const response = await fetch(url + "/get/" + encodeURIComponent(key), {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      signal: AbortSignal.timeout(1800),
    });
    if (!response.ok) return null;
    const payload = await response.json() as { result?: string | null };
    if (!payload.result) return null;
    const envelope = JSON.parse(payload.result) as RedisEnvelope<T>;
    return envelope.value ?? null;
  } catch { return null; }
}

export async function redisSet<T>(key: string, value: T, ttlSeconds = 900): Promise<void> {
  const { url, token } = redisConfig();
  if (!url || !token) return;
  try {
    const encoded = encodeURIComponent(JSON.stringify({ value }));
    await fetch(url + "/set/" + encodeURIComponent(key) + "/" + encoded + "/EX/" + ttlSeconds, {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      signal: AbortSignal.timeout(1800),
    });
  } catch { /* Redis is an optional acceleration layer; the database/provider remains the source of truth. */ }
}
