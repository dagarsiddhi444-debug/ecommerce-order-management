import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getOrCreateCart,
  populateCart,
  buildCartPayload,
} from '../utils/cart.js';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  await populateCart(cart);
  res.json({ cart: buildCartPayload(cart) });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const requestedQuantity = Math.max(Number(quantity) || 1, 1);

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Invalid product.');
  }

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  if (product.stock < 1) {
    res.status(400);
    throw new Error('This product is currently out of stock.');
  }

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find(
    (item) => item.product.toString() === productId
  );
  const nextQuantity = (existing?.quantity || 0) + requestedQuantity;

  if (nextQuantity > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} unit(s) available.`);
  }

  if (existing) {
    existing.quantity = nextQuantity;
  } else {
    cart.items.push({ product: product._id, quantity: requestedQuantity });
  }

  await cart.save();
  await populateCart(cart);

  res.status(201).json({
    cart: buildCartPayload(cart),
    message: `${product.name} added to your cart.`,
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  const { productId } = req.params;

  if (!Number.isInteger(quantity) || quantity < 0) {
    res.status(400);
    throw new Error('Quantity must be a whole number.');
  }

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find(
    (cartItem) => cartItem.product.toString() === productId
  );

  if (!item) {
    res.status(404);
    throw new Error('This item is not in your cart.');
  }

  if (quantity === 0) {
    cart.items = cart.items.filter(
      (cartItem) => cartItem.product.toString() !== productId
    );
  } else {
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      res.status(404);
      throw new Error('Product not found.');
    }
    if (quantity > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} unit(s) available.`);
    }
    item.quantity = quantity;
  }

  await cart.save();
  await populateCart(cart);
  res.json({ cart: buildCartPayload(cart), message: 'Cart updated.' });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter(
    (item) => item.product.toString() !== req.params.productId
  );
  await cart.save();
  await populateCart(cart);

  res.json({ cart: buildCartPayload(cart), message: 'Item removed.' });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();

  res.json({
    cart: { items: [], itemCount: 0, itemsTotal: 0, shippingFee: 0, total: 0 },
    message: 'Cart cleared.',
  });
});
