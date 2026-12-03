import Cart from '../models/Cart.js';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getOrCreateCart,
  populateCart,
} from '../utils/cart.js';
import { calculateTotals, roundMoney } from '../utils/pricing.js';

function generateOrderNumber() {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ORD-${stamp}-${random}`;
}

function cleanAddress(address = {}) {
  const required = [
    'fullName',
    'phone',
    'street',
    'city',
    'state',
    'postalCode',
    'country',
  ];

  const cleaned = {};
  for (const field of required) {
    const value = String(address[field] || '').trim();
    if (!value) {
      const error = new Error(`Shipping ${field} is required.`);
      error.statusCode = 400;
      throw error;
    }
    cleaned[field] = value;
  }
  return cleaned;
}

async function restoreStock(order) {
  if (order.stockRestored) return;
  await Promise.all(
    order.items.map((item) =>
      Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      )
    )
  );
  order.stockRestored = true;
}

export const createOrder = asyncHandler(async (req, res) => {
  const shippingAddress = cleanAddress(req.body.shippingAddress);
  const paymentMethod = req.body.paymentMethod;
  if (!['COD', 'Demo Card'].includes(paymentMethod)) {
    res.status(400);
    throw new Error('Please choose a valid payment method.');
  }

  const cart = await getOrCreateCart(req.user._id);
  await populateCart(cart);

  if (!cart.items.length) {
    res.status(400);
    throw new Error('Your cart is empty.');
  }

  const items = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images?.[0] || '',
    price: item.product.price,
    quantity: item.quantity,
  }));

  const itemsTotal = roundMoney(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  const totals = calculateTotals(itemsTotal);

  const adjusted = [];
  try {
    for (const item of items) {
      const result = await Product.updateOne(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } }
      );

      if (result.modifiedCount !== 1) {
        const error = new Error(
          `${item.name} does not have enough stock. Please update your cart.`
        );
        error.statusCode = 400;
        throw error;
      }
      adjusted.push(item);
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'Demo Card' ? 'Paid' : 'Pending',
      itemsTotal: totals.itemsTotal,
      shippingFee: totals.shippingFee,
      total: totals.total,
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          note:
            paymentMethod === 'Demo Card'
              ? 'Order placed and demo payment captured.'
              : 'Order placed. Payment will be collected on delivery.',
        },
      ],
    });

    await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });

    res.status(201).json({
      order,
      message: 'Order placed successfully.',
    });
  } catch (error) {
    await Promise.all(
      adjusted.map((item) =>
        Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } }
        )
      )
    );
    throw error;
  }
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json({ orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    'user',
    'name email'
  );

  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  const isOwner = order.user._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not have access to this order.');
  }

  res.json({ order });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && ORDER_STATUSES.includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    filter.orderNumber = new RegExp(req.query.search, 'i');
  }

  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(250);

  res.json({ orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    res.status(400);
    throw new Error('Invalid order status.');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  if (order.status === status) {
    res.status(400);
    throw new Error('The order is already in this status.');
  }

  if (order.status === 'Cancelled') {
    res.status(400);
    throw new Error('A cancelled order cannot be updated.');
  }

  if (order.status === 'Delivered' && status !== 'Delivered') {
    res.status(400);
    throw new Error('A delivered order cannot be moved to another status.');
  }

  if (status === 'Cancelled') {
    await restoreStock(order);
    order.cancelledAt = new Date();
  }

  if (status === 'Delivered') {
    order.deliveredAt = new Date();
    order.paymentStatus = 'Paid';
  }

  order.status = status;
  order.statusHistory.push({
    status,
    note: req.body.note || `Status updated to ${status} by admin.`,
  });

  await order.save();
  res.json({ order, message: `Order marked as ${status}.` });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found.');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('You do not have access to this order.');
  }

  if (order.status !== 'Pending') {
    res.status(400);
    throw new Error('Only pending orders can be cancelled.');
  }

  await restoreStock(order);
  order.status = 'Cancelled';
  order.cancelledAt = new Date();
  order.statusHistory.push({
    status: 'Cancelled',
    note: 'Order cancelled by customer.',
  });
  await order.save();

  res.json({ order, message: 'Order cancelled successfully.' });
});

export const getAdminStats = asyncHandler(async (_req, res) => {
  const [
    totalProducts,
    activeProducts,
    totalOrders,
    pendingOrders,
    totalUsers,
    lowStock,
    recentOrders,
    revenueResult,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.countDocuments({ status: 'Pending' }),
    User.countDocuments({ role: 'user' }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .select('name stock images')
      .sort({ stock: 1 })
      .limit(6),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$total' } } },
    ]),
  ]);

  res.json({
    stats: {
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      totalUsers,
      revenue: roundMoney(revenueResult[0]?.revenue || 0),
    },
    lowStock,
    recentOrders,
  });
});
