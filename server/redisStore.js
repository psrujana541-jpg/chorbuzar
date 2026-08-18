const Redis = require('ioredis');

class RedisStore {
  constructor() {
    this.redisClient = null;
    this.isRedisConnected = false;
    this.localCache = new Map();

    const redisUrl = process.env.REDIS_URL || (process.env.REDIS_HOST ? `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT || 6379}` : null);

    if (redisUrl) {
      try {
        console.log(`📡 Connecting to Redis server...`);
        this.redisClient = new Redis(redisUrl, {
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false,
          retryStrategy() {
            // Do not retry indefinitely on error
            return false;
          }
        });

        this.redisClient.on('connect', () => {
          console.log('✅ Connected to Redis successfully!');
          this.isRedisConnected = true;
        });

        this.redisClient.on('error', (err) => {
          this.isRedisConnected = false;
        });
      } catch (e) {
        this.isRedisConnected = false;
      }
    } else {
      console.log('ℹ️ Standard in-memory state store active.');
    }
  }

  saveRoom(code, room) {
    if (!code || !room) return;
    this.localCache.set(code, room);

    if (this.isRedisConnected && this.redisClient) {
      try {
        this.redisClient.set(`room:${code}`, JSON.stringify(room), 'EX', 86400).catch(() => {
          this.isRedisConnected = false;
        });
      } catch (err) {
        this.isRedisConnected = false;
      }
    }
  }

  getRoom(code) {
    if (!code) return null;
    return this.localCache.get(code) || null;
  }

  deleteRoom(code) {
    if (!code) return;
    this.localCache.delete(code);

    if (this.isRedisConnected && this.redisClient) {
      try {
        this.redisClient.del(`room:${code}`).catch(() => {});
      } catch (err) {}
    }
  }

  getAllRooms() {
    return this.localCache;
  }
}

module.exports = new RedisStore();
