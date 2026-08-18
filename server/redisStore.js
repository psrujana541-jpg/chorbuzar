const Redis = require('ioredis');

class RedisStore {
  constructor() {
    this.redisClient = null;
    this.isRedisConnected = false;
    this.localCache = new Map();

    const redisUrl = process.env.REDIS_URL || (process.env.REDIS_HOST ? `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT || 6379}` : null);

    if (redisUrl) {
      try {
        console.log(`📡 Connecting to Redis server at ${redisUrl}...`);
        this.redisClient = new Redis(redisUrl, {
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false
        });

        this.redisClient.on('connect', () => {
          console.log('✅ Connected to Redis successfully!');
          this.isRedisConnected = true;
        });

        this.redisClient.on('error', (err) => {
          console.warn('⚠️ Redis Connection Warning (Using In-Memory Fallback):', err.message);
          this.isRedisConnected = false;
        });
      } catch (e) {
        console.warn('⚠️ Redis initialization error (Using In-Memory Fallback):', e.message);
      }
    } else {
      console.log('ℹ️ No REDIS_URL configured. Running with standard high-performance In-Memory state store.');
    }
  }

  async saveRoom(code, room) {
    if (!code || !room) return;
    this.localCache.set(code, room);

    if (this.isRedisConnected && this.redisClient) {
      try {
        // Expire room state automatically after 24 hours of inactivity
        await this.redisClient.set(`room:${code}`, JSON.stringify(room), 'EX', 86400);
      } catch (err) {
        console.warn(`[Redis Save Error] Code: ${code}`, err.message);
      }
    }
  }

  async getRoom(code) {
    if (!code) return null;

    if (this.isRedisConnected && this.redisClient) {
      try {
        const data = await this.redisClient.get(`room:${code}`);
        if (data) {
          const parsed = JSON.parse(data);
          this.localCache.set(code, parsed);
          return parsed;
        }
      } catch (err) {
        console.warn(`[Redis Get Error] Code: ${code}`, err.message);
      }
    }

    return this.localCache.get(code) || null;
  }

  async deleteRoom(code) {
    if (!code) return;
    this.localCache.delete(code);

    if (this.isRedisConnected && this.redisClient) {
      try {
        await this.redisClient.del(`room:${code}`);
      } catch (err) {
        console.warn(`[Redis Delete Error] Code: ${code}`, err.message);
      }
    }
  }

  getAllRooms() {
    return this.localCache;
  }
}

module.exports = new RedisStore();
