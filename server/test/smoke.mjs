import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'shopnest-test-secret';
process.env.CLIENT_URL = 'http://localhost:5173';

const mongod = await MongoMemoryServer.create();
process.env.MONGO_URI = mongod.getUri('shopnest_test');

const { default: app } = await import('../app.js');
const { default: User } = await import('../models/User.js');
const { default: Category } = await import('../models/Category.js');
const { default: Product } = await import('../models/Product.js');

await mongoose.connect(process.env.MONGO_URI);

const admin = await User.create({
  name: 'Test Admin',
  email: 'admin@test.com',
  password: 'Admin@123',
  role: 'admin',
});

const category = await Category.create({
  name: 'Test Electronics',
  description: 'Test category',
});

const product = await Product.create({
  name: 'Test Headphones',
  description: 'A product created for the API smoke test.',
  price: 1500,
  compareAtPrice: 2000,
  category: category._id,
  stock: 10,
  images: ['https://example.com/headphones.jpg'],
  featured: true,
});

const agent = request.agent(app);
const adminAgent = request.agent(app);

let orderId;
let reviewId;

console.log('1. Health check');
await agent.get('/api/health').expect(200);

console.log('2. Register customer');
await agent
  .post('/api/auth/register')
  .send({
    name: 'Test Customer',
    email: 'customer@test.com',
    password: 'Demo@123',
  })
  .expect(201);

console.log('3. Session check');
const me = await agent.get('/api/auth/me').expect(200);
assert.equal(me.body.user.email, 'customer@test.com');

console.log('4. Public product listing, search and categories');
const productsResponse = await agent.get('/api/products?search=headphones').expect(200);
assert.equal(productsResponse.body.products.length, 1);
await agent.get('/api/categories').expect(200);

console.log('5. Wishlist toggle');
const wishlist = await agent
  .post(`/api/wishlist/${product._id}`)
  .expect(200);
assert.equal(wishlist.body.added, true);

console.log('6. Cart add and update');
const cartResponse = await agent
  .post('/api/cart')
  .send({ productId: product._id.toString(), quantity: 2 })
  .expect(201);
assert.equal(cartResponse.body.cart.itemCount, 2);
await agent
  .patch(`/api/cart/${product._id}`)
  .send({ quantity: 3 })
  .expect(200);

console.log('7. Place order');
const orderResponse = await agent
  .post('/api/orders')
  .send({
    shippingAddress: {
      fullName: 'Test Customer',
      phone: '9876543210',
      street: '1 Test Street',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'India',
    },
    paymentMethod: 'COD',
  })
  .expect(201);
orderId = orderResponse.body.order._id;
assert.equal(orderResponse.body.order.items[0].quantity, 3);

const productAfterOrder = await Product.findById(product._id);
assert.equal(productAfterOrder.stock, 7);

console.log('8. Order history');
const myOrders = await agent.get('/api/orders/mine').expect(200);
assert.equal(myOrders.body.orders.length, 1);

console.log('9. Create pending review');
const reviewResponse = await agent
  .post(`/api/products/${product._id}/reviews`)
  .send({
    rating: 5,
    title: 'Great test product',
    comment: 'This review was created by the automated smoke test.',
  })
  .expect(201);
reviewId = reviewResponse.body.review._id;

console.log('10. Admin login and stats');
await adminAgent
  .post('/api/auth/login')
  .send({ email: 'admin@test.com', password: 'Admin@123' })
  .expect(200);
const stats = await adminAgent.get('/api/admin/stats').expect(200);
assert.equal(stats.body.stats.totalOrders, 1);
assert.equal(stats.body.stats.pendingOrders, 1);

console.log('11. Admin review moderation');
const pendingReviews = await adminAgent
  .get('/api/reviews/admin?approved=false')
  .expect(200);
assert.equal(pendingReviews.body.reviews.length, 1);
await adminAgent
  .patch(`/api/reviews/admin/${reviewId}/approve`)
  .send({ isApproved: true })
  .expect(200);

const publicReviews = await agent
  .get(`/api/products/${product._id}/reviews`)
  .expect(200);
assert.equal(publicReviews.body.reviews.length, 1);
assert.equal(publicReviews.body.summary.average, 5);

console.log('12. Admin order status update');
const updatedOrder = await adminAgent
  .patch(`/api/admin/orders/${orderId}/status`)
  .send({ status: 'Processing' })
  .expect(200);
assert.equal(updatedOrder.body.order.status, 'Processing');

console.log('13. Admin creates category and product');
const newCategory = await adminAgent
  .post('/api/categories')
  .send({ name: 'Test Home', description: 'Home items' })
  .expect(201);
const createdProduct = await adminAgent
  .post('/api/products')
  .send({
    name: 'Test Lamp',
    description: 'A lamp created during the smoke test.',
    price: 999,
    category: newCategory.body.category._id,
    stock: 4,
    images: 'https://example.com/lamp.jpg',
    featured: false,
  })
  .expect(201);
assert.equal(createdProduct.body.product.name, 'Test Lamp');

console.log('14. Customer cancellation restores stock');
await agent
  .post('/api/cart')
  .send({ productId: createdProduct.body.product._id, quantity: 2 })
  .expect(201);

const secondOrder = await agent
  .post('/api/orders')
  .send({
    shippingAddress: {
      fullName: 'Test Customer',
      phone: '9876543210',
      street: '1 Test Street',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'India',
    },
    paymentMethod: 'Demo Card',
  })
  .expect(201);

const stockAfterOrder = await Product.findById(createdProduct.body.product._id);
assert.equal(stockAfterOrder.stock, 2);

const cancelledOrder = await agent
  .patch(`/api/orders/${secondOrder.body.order._id}/cancel`)
  .expect(200);
assert.equal(cancelledOrder.body.order.status, 'Cancelled');

const stockAfterCancel = await Product.findById(createdProduct.body.product._id);
assert.equal(stockAfterCancel.stock, 4);

console.log('15. Empty checkout is rejected');
const emptyOrder = await agent
  .post('/api/orders')
  .send({
    shippingAddress: {
      fullName: 'Test Customer',
      phone: '9876543210',
      street: '1 Test Street',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'India',
    },
    paymentMethod: 'Demo Card',
  })
  .expect(400);
assert.equal(emptyOrder.body.message, 'Your cart is empty.');

await mongoose.disconnect();
await mongod.stop();

console.log('\nAll API smoke tests passed.');
