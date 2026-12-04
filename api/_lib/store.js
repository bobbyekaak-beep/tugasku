import { Redis } from '@upstash/redis';
import { createRedisStore } from '../../server/src/redisStore.js';

// Vercel Marketplace (Upstash Redis) mengisi salah satu pasangan variabel ini.
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const store = createRedisStore(new Redis({ url, token }));
