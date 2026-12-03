import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'node:child_process';

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri('shopnest_dev');
process.env.MONGO_URI = uri;
process.env.JWT_SECRET = 'shopnest-local-dev-secret';
process.env.NODE_ENV = 'development';
process.env.PORT = '5000';
process.env.CLIENT_URL = 'http://localhost:5173';

console.log('Starting temporary MongoDB for visual testing...');
const seedCode = await new Promise((resolve) => {
  const child = spawn(process.execPath, ['seed/seed.js'], {
    env: { ...process.env, MONGO_URI: uri },
    stdio: 'inherit',
  });
  child.on('exit', resolve);
});

if (seedCode !== 0) {
  await mongod.stop();
  process.exit(seedCode || 1);
}

const mongoose = (await import('mongoose')).default;
await mongoose.connect(uri);

const { default: app } = await import('../app.js');
const server = app.listen(5000, () => {
  console.log('ShopNest API (memory DB) running on http://localhost:5000');
});

const shutdown = async () => {
  server.close();
  await mongod.stop();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
