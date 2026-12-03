import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'node:child_process';
import mongoose from 'mongoose';

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri('shopnest_seed_check');

const exitCode = await new Promise((resolve) => {
  const child = spawn(process.execPath, ['seed/seed.js'], {
    env: { ...process.env, MONGO_URI: uri },
    stdio: 'inherit',
  });
  child.on('exit', resolve);
});

if (exitCode !== 0) {
  await mongod.stop();
  process.exit(exitCode || 1);
}

await mongoose.connect(uri);
const counts = {
  users: await mongoose.connection.db.collection('users').countDocuments(),
  categories: await mongoose.connection.db.collection('categories').countDocuments(),
  products: await mongoose.connection.db.collection('products').countDocuments(),
  reviews: await mongoose.connection.db.collection('reviews').countDocuments(),
  orders: await mongoose.connection.db.collection('orders').countDocuments(),
};
console.log('Seed counts:', counts);
await mongoose.disconnect();
await mongod.stop();

if (counts.products !== 17 || counts.orders !== 3 || counts.reviews !== 9) {
  console.error('Unexpected seed counts.');
  process.exit(1);
}

console.log('Seed verification passed.');
