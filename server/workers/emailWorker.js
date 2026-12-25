import { Worker } from "bullmq";
import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";
const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });

new Worker(
  "emailQueue",
  async (job) => {
    console.log("Sending Email:", job.data.email);
  },
  { connection }
);
