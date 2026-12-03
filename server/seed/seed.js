import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';

dotenv.config();

const image = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Add it to server/.env first.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB. Seeding ShopNest...');

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Review.deleteMany({}),
    Cart.deleteMany({}),
    Order.deleteMany({}),
  ]);

  const [electronics, fashion, footwear, accessories, home, fitness] =
    await Category.create([
      { name: 'Electronics', description: 'Smart tech for everyday life.' },
      { name: 'Fashion', description: 'Easy, comfortable everyday style.' },
      { name: 'Footwear', description: 'Sneakers, runners and daily pairs.' },
      { name: 'Accessories', description: 'The details that finish the look.' },
      { name: 'Home & Living', description: 'Small upgrades for your space.' },
      { name: 'Fitness', description: 'Gear for movement and recovery.' },
    ]);

  const productData = [
    {
      name: 'Aurora Wireless Headphones',
      brand: 'Auralis',
      description:
        'Immersive over-ear headphones with active noise cancellation, 40-hour battery life and plush memory-foam ear cushions. Designed for commutes, deep work and everything in between.',
      price: 2499,
      compareAtPrice: 3299,
      category: electronics._id,
      stock: 24,
      featured: true,
      images: [image('photo-1505740420928-5e560c06d30e')],
    },
    {
      name: 'Pulse Smartwatch S2',
      brand: 'Pulse',
      description:
        'A slim everyday smartwatch with heart-rate tracking, sleep insights, 90 workout modes and a bright always-on display. Up to 10 days of battery on a single charge.',
      price: 3999,
      compareAtPrice: 4999,
      category: electronics._id,
      stock: 18,
      featured: true,
      images: [image('photo-1523275335684-37898b6baf30')],
    },
    {
      name: 'Lumen Portable Speaker',
      brand: 'Lumen',
      description:
        'Room-filling 360-degree sound in a compact, splash-resistant body. Pair two speakers for stereo audio and enjoy up to 16 hours of playback.',
      price: 1899,
      compareAtPrice: 2499,
      category: electronics._id,
      stock: 30,
      images: [image('photo-1608043152269-423dbba4e7e1')],
    },
    {
      name: 'Nimbus Mechanical Keyboard',
      brand: 'Nimbus',
      description:
        'A compact 75% mechanical keyboard with hot-swappable switches, white backlighting and a satisfying, responsive typing feel for work or play.',
      price: 2799,
      category: electronics._id,
      stock: 15,
      images: [image('photo-1587829741301-dc798b83add3')],
    },
    {
      name: 'Orbit Wireless Mouse',
      brand: 'Nimbus',
      description:
        'Lightweight wireless mouse with silent clicks, adjustable DPI and a sculpted shape that stays comfortable through long sessions.',
      price: 899,
      category: electronics._id,
      stock: 40,
      images: [image('photo-1527864550417-7fd91fc51a46')],
    },
    {
      name: 'Vision 4K Camera',
      brand: 'Vision',
      description:
        'A beginner-friendly mirrorless camera with 4K video, a 24MP sensor and fast autofocus. Includes a versatile kit lens for travel and everyday storytelling.',
      price: 12999,
      compareAtPrice: 14999,
      category: electronics._id,
      stock: 8,
      featured: true,
      images: [image('photo-1516035069371-29a1b244cc32')],
    },
    {
      name: 'Everyday Cotton Shirt',
      brand: 'Loom & Co.',
      description:
        'A breathable, relaxed-fit cotton shirt with a soft washed finish. An easy layer for workdays, weekends and everything between.',
      price: 999,
      category: fashion._id,
      stock: 35,
      images: [image('photo-1521572163474-6864f9cf17ab')],
    },
    {
      name: 'Urban Canvas Backpack',
      brand: 'Roam',
      description:
        'A durable canvas backpack with a padded laptop sleeve, bottle pockets and thoughtful internal organisation. Built for daily commutes and short trips.',
      price: 1499,
      compareAtPrice: 1999,
      category: fashion._id,
      stock: 20,
      featured: true,
      images: [image('photo-1553062407-98eeb64c6a62')],
    },
    {
      name: 'Classic Aviator Sunglasses',
      brand: 'Solstice',
      description:
        'Timeless metal-frame aviators with UV400 lenses and a lightweight fit. Comes with a protective case and microfibre cloth.',
      price: 1299,
      category: accessories._id,
      stock: 25,
      featured: true,
      images: [image('photo-1511499767150-a48a237f0083')],
    },
    {
      name: 'Minimal Leather Wallet',
      brand: 'Tanner',
      description:
        'A slim full-grain leather wallet with six card slots, a note compartment and a quick-access outer pocket. Ages beautifully with use.',
      price: 699,
      category: accessories._id,
      stock: 50,
      images: [image('photo-1627123424574-724758594e93')],
    },
    {
      name: 'Stride Running Shoes',
      brand: 'Stride',
      description:
        'Responsive daily trainers with a breathable knit upper and cushioned midsole. Made for easy runs, gym days and long walks.',
      price: 2199,
      compareAtPrice: 2799,
      category: footwear._id,
      stock: 22,
      featured: true,
      images: [image('photo-1542291026-7eec264c27ff')],
    },
    {
      name: 'Court Classic Sneakers',
      brand: 'Stride',
      description:
        'Clean, low-profile sneakers in soft leather with a durable rubber sole. A reliable finish for casual outfits.',
      price: 1799,
      category: footwear._id,
      stock: 18,
      images: [image('photo-1600269452121-4f2416e55c28')],
    },
    {
      name: 'Terra Ceramic Planter',
      brand: 'Terra',
      description:
        'A hand-finished ceramic planter with a warm, matte glaze. Includes a drainage hole and matching saucer for healthy plants.',
      price: 549,
      category: home._id,
      stock: 40,
      images: [image('photo-1485955900006-10f4d324d411')],
    },
    {
      name: 'Nordic Table Lamp',
      brand: 'Hygge',
      description:
        'A compact table lamp with a linen shade and warm, diffused light. Perfect for bedside tables, reading corners and cosy evenings.',
      price: 1699,
      category: home._id,
      stock: 14,
      images: [image('photo-1507473885765-e6ed057f782c')],
    },
    {
      name: 'Cloud Comfort Chair',
      brand: 'Hygge',
      description:
        'A softly upholstered lounge chair with generous cushioning and a solid wood frame. A comfortable spot for reading, resting or working.',
      price: 4999,
      category: home._id,
      stock: 6,
      featured: true,
      images: [image('photo-1503602642458-232111445657')],
    },
    {
      name: 'FlexGrip Yoga Mat',
      brand: 'FlexGrip',
      description:
        'A non-slip, 6mm yoga mat with a cushioned grip and carrying strap. Lightweight enough to take to class and supportive enough for daily practice.',
      price: 799,
      category: fitness._id,
      stock: 30,
      images: [image('photo-1601925260368-ae2f83cf8b7f')],
    },
    {
      name: 'Steel Insulated Bottle',
      brand: 'Roam',
      description:
        'Double-wall stainless steel bottle that keeps drinks cold for 24 hours or hot for 12. Leak-proof lid and a powder-coated finish.',
      price: 599,
      category: fitness._id,
      stock: 45,
      images: [image('photo-1602143407151-7111542de6e8')],
    },
  ];

  const products = await Product.create(productData);
  const byName = Object.fromEntries(products.map((p) => [p.name, p]));

  const admin = await User.create({
    name: 'ShopNest Admin',
    email: 'admin@shopnest.com',
    password: 'Admin@123',
    role: 'admin',
  });

  const demo = await User.create({
    name: 'Demo Customer',
    email: 'demo@shopnest.com',
    password: 'Demo@123',
    role: 'user',
    addresses: [
      {
        label: 'Home',
        fullName: 'Demo Customer',
        phone: '9876543210',
        street: '42 Market Lane, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
      },
    ],
    wishlist: [byName['Classic Aviator Sunglasses']._id],
  });

  const aarav = await User.create({
    name: 'Aarav Mehta',
    email: 'aarav@example.com',
    password: 'Demo@123',
  });

  const priya = await User.create({
    name: 'Priya Nair',
    email: 'priya@example.com',
    password: 'Demo@123',
  });

  await Review.create([
    {
      user: demo._id,
      product: byName['Aurora Wireless Headphones']._id,
      rating: 5,
      title: 'Excellent for the price',
      comment:
        'The noise cancellation is genuinely useful on my commute and the battery easily lasts a week of office use.',
      isApproved: true,
      verifiedPurchase: true,
    },
    {
      user: aarav._id,
      product: byName['Aurora Wireless Headphones']._id,
      rating: 4,
      title: 'Comfortable all day',
      comment:
        'Very comfortable pads and clear sound. I would have liked a slightly smaller carry case.',
      isApproved: true,
    },
    {
      user: priya._id,
      product: byName['Aurora Wireless Headphones']._id,
      rating: 5,
      title: 'My new daily pair',
      comment:
        'Warm sound, simple controls and a really nice finish. Happy with this purchase.',
      isApproved: true,
    },
    {
      user: aarav._id,
      product: byName['Pulse Smartwatch S2']._id,
      rating: 4,
      title: 'Great battery life',
      comment:
        'The screen is bright and the battery truly lasts. Sleep tracking is a little basic but good enough.',
      isApproved: true,
    },
    {
      user: priya._id,
      product: byName['Pulse Smartwatch S2']._id,
      rating: 5,
      title: 'Light and easy to wear',
      comment:
        'I forget I am wearing it. Step tracking and workout modes work well for my routine.',
      isApproved: true,
    },
    {
      user: demo._id,
      product: byName['Urban Canvas Backpack']._id,
      rating: 5,
      title: 'Perfect everyday bag',
      comment:
        'Fits my laptop, water bottle and lunch without feeling bulky. The canvas feels sturdy.',
      isApproved: true,
      verifiedPurchase: true,
    },
    {
      user: priya._id,
      product: byName['Stride Running Shoes']._id,
      rating: 4,
      title: 'Comfortable daily trainers',
      comment:
        'Good cushioning for short runs and walks. I went half a size up and the fit is right.',
      isApproved: true,
      verifiedPurchase: true,
    },
    {
      user: aarav._id,
      product: byName['Vision 4K Camera']._id,
      rating: 5,
      title: 'Brilliant starter camera',
      comment:
        'Easy to learn and the video quality is excellent. The kit lens covers most of what I need.',
      isApproved: true,
      verifiedPurchase: true,
    },
    {
      user: demo._id,
      product: byName['Lumen Portable Speaker']._id,
      rating: 5,
      title: 'Big sound, small package',
      comment:
        'Surprisingly loud and clear for the size. Waiting for approval, but I am very happy with it.',
      isApproved: false,
      verifiedPurchase: false,
    },
  ]);

  await Product.findByIdAndUpdate(byName['Aurora Wireless Headphones']._id, {
    ratingAverage: 4.7,
    ratingCount: 3,
  });
  await Product.findByIdAndUpdate(byName['Pulse Smartwatch S2']._id, {
    ratingAverage: 4.5,
    ratingCount: 2,
  });
  await Product.findByIdAndUpdate(byName['Urban Canvas Backpack']._id, {
    ratingAverage: 5,
    ratingCount: 1,
  });
  await Product.findByIdAndUpdate(byName['Stride Running Shoes']._id, {
    ratingAverage: 4,
    ratingCount: 1,
  });
  await Product.findByIdAndUpdate(byName['Vision 4K Camera']._id, {
    ratingAverage: 5,
    ratingCount: 1,
  });

  const address = {
    fullName: 'Demo Customer',
    phone: '9876543210',
    street: '42 Market Lane, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    country: 'India',
  };

  const deliveredItems = [
    {
      product: byName['Aurora Wireless Headphones']._id,
      name: byName['Aurora Wireless Headphones'].name,
      image: byName['Aurora Wireless Headphones'].images[0],
      price: byName['Aurora Wireless Headphones'].price,
      quantity: 1,
    },
    {
      product: byName['Urban Canvas Backpack']._id,
      name: byName['Urban Canvas Backpack'].name,
      image: byName['Urban Canvas Backpack'].images[0],
      price: byName['Urban Canvas Backpack'].price,
      quantity: 1,
    },
  ];

  await Order.create({
    orderNumber: 'ORD-DEMO-0001',
    user: demo._id,
    items: deliveredItems,
    shippingAddress: address,
    paymentMethod: 'Demo Card',
    paymentStatus: 'Paid',
    itemsTotal: 3998,
    shippingFee: 0,
    total: 3998,
    status: 'Delivered',
    statusHistory: [
      { status: 'Pending', note: 'Order placed and demo payment captured.', at: daysAgo(18) },
      { status: 'Processing', note: 'Order packed by the store.', at: daysAgo(17) },
      { status: 'Shipped', note: 'Handed over to the delivery partner.', at: daysAgo(16) },
      { status: 'Delivered', note: 'Delivered to the customer.', at: daysAgo(14) },
    ],
    deliveredAt: daysAgo(14),
  });

  await Order.create({
    orderNumber: 'ORD-DEMO-0002',
    user: demo._id,
    items: [
      {
        product: byName['Vision 4K Camera']._id,
        name: byName['Vision 4K Camera'].name,
        image: byName['Vision 4K Camera'].images[0],
        price: byName['Vision 4K Camera'].price,
        quantity: 1,
      },
    ],
    shippingAddress: address,
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    itemsTotal: 12999,
    shippingFee: 0,
    total: 12999,
    status: 'Pending',
    statusHistory: [
      {
        status: 'Pending',
        note: 'Order placed. Payment will be collected on delivery.',
        at: daysAgo(1),
      },
    ],
  });

  await Order.create({
    orderNumber: 'ORD-DEMO-0003',
    user: priya._id,
    items: [
      {
        product: byName['Stride Running Shoes']._id,
        name: byName['Stride Running Shoes'].name,
        image: byName['Stride Running Shoes'].images[0],
        price: byName['Stride Running Shoes'].price,
        quantity: 1,
      },
      {
        product: byName['FlexGrip Yoga Mat']._id,
        name: byName['FlexGrip Yoga Mat'].name,
        image: byName['FlexGrip Yoga Mat'].images[0],
        price: byName['FlexGrip Yoga Mat'].price,
        quantity: 1,
      },
    ],
    shippingAddress: {
      fullName: 'Priya Nair',
      phone: '9812345678',
      street: '18 Lake View Road',
      city: 'Kochi',
      state: 'Kerala',
      postalCode: '682016',
      country: 'India',
    },
    paymentMethod: 'COD',
    paymentStatus: 'Paid',
    itemsTotal: 2998,
    shippingFee: 0,
    total: 2998,
    status: 'Delivered',
    statusHistory: [
      { status: 'Pending', note: 'Order placed.', at: daysAgo(10) },
      { status: 'Delivered', note: 'Delivered to the customer.', at: daysAgo(7) },
    ],
    deliveredAt: daysAgo(7),
  });

  console.log('\nSeed complete.');
  console.log('Admin:    admin@shopnest.com / Admin@123');
  console.log('Customer: demo@shopnest.com  / Demo@123');
  console.log('Other reviewers: aarav@example.com, priya@example.com / Demo@123');
  console.log(`Admin user id: ${admin._id}`);
  console.log(`Products: ${products.length}`);
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('Seed failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
