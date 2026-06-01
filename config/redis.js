// config/redis.js
const redis = require('redis');

const redisClient = redis.createClient({
    url: process.env.REDIS_URL
});

redisClient.on('error', (err) => console.error('❌ Redis Client Error:', err));
redisClient.on('connect', () => console.log('⚡ Redis Cache connected successfully!'));

// Initialize connection automatically
redisClient.connect();

module.exports = redisClient;
