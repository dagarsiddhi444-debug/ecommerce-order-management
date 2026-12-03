import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recalculateProductRating } from '../utils/recalculateRating.js';

export const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Invalid product.');
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  const [reviews, breakdown] = await Promise.all([
    Review.find({ product: productId, isApproved: true })
      .populate('user', 'name')
      .sort({ createdAt: -1 }),
    Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId), isApproved: true } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]),
  ]);

  const breakdownMap = Object.fromEntries(
    breakdown.map((row) => [row._id, row.count])
  );

  res.json({
    reviews,
    summary: {
      average: product.ratingAverage,
      count: product.ratingCount,
      breakdown: [5, 4, 3, 2, 1].map((rating) => ({
        rating,
        count: breakdownMap[rating] || 0,
      })),
    },
  });
});

export const getMyReviewForProduct = asyncHandler(async (req, res) => {
  const review = await Review.findOne({
    user: req.user._id,
    product: req.params.productId,
  });

  res.json({ review: review || null });
});

export const createReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, comment, title } = req.body;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Invalid product.');
  }

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  const existing = await Review.findOne({
    user: req.user._id,
    product: productId,
  });
  if (existing) {
    res.status(400);
    throw new Error('You have already reviewed this product.');
  }

  const verifiedPurchase = Boolean(
    await Order.exists({
      user: req.user._id,
      'items.product': productId,
      status: { $ne: 'Cancelled' },
    })
  );

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    rating: Number(rating),
    title,
    comment,
    verifiedPurchase,
    isApproved: false,
  });

  await review.populate('user', 'name');

  res.status(201).json({
    review,
    message:
      'Thanks for your review. It will appear once an admin approves it.',
  });
});

export const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found.');
  }

  if (review.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('You can only edit your own review.');
  }

  if (req.body.rating !== undefined) review.rating = Number(req.body.rating);
  if (req.body.title !== undefined) review.title = req.body.title;
  if (req.body.comment !== undefined) review.comment = req.body.comment;

  review.isApproved = false;
  await review.save();
  await recalculateProductRating(review.product);
  await review.populate('user', 'name');

  res.json({
    review,
    message: 'Review updated. It will be visible again after approval.',
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found.');
  }

  const isOwner = review.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You do not have permission to delete this review.');
  }

  const productId = review.product;
  await review.deleteOne();
  await recalculateProductRating(productId);

  res.json({ message: 'Review deleted.' });
});

export const getAdminReviews = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.approved === 'true') filter.isApproved = true;
  if (req.query.approved === 'false') filter.isApproved = false;

  const reviews = await Review.find(filter)
    .populate('user', 'name email')
    .populate('product', 'name slug images')
    .sort({ createdAt: -1 });

  res.json({ reviews });
});

export const approveReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found.');
  }

  review.isApproved = req.body.isApproved ?? true;
  await review.save();
  await recalculateProductRating(review.product);
  await review.populate('user', 'name');
  await review.populate('product', 'name slug');

  res.json({
    review,
    message: review.isApproved
      ? 'Review approved and published.'
      : 'Review unapproved and hidden.',
  });
});
