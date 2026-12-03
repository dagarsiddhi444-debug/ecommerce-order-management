import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';

export async function recalculateProductRating(productId) {
  const stats = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
        isApproved: true,
      },
    },
    {
      $group: {
        _id: null,
        average: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const average = stats[0]?.average || 0;
  const count = stats[0]?.count || 0;

  await Product.findByIdAndUpdate(productId, {
    ratingAverage: Math.round(average * 10) / 10,
    ratingCount: count,
  });

  return { average: Math.round(average * 10) / 10, count };
}
