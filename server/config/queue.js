import { Queue } from "bullmq";
import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

// BullMQ requires maxRetriesPerRequest to be null on blocking connections.
const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });

export const aiQueue = new Queue("aiQueue", { connection });
export const emailQueue = new Queue("emailQueue", { connection });
export const analyticsQueue = new Queue("analyticsQueue", { connection });
