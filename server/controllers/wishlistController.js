import mongoose from 'mongoose';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function getUserWishlist(userId) {
  const user = await User.findById(userId).populate(
    'wishlist',
    'name slug price images ratingAverage ratingCount stock isActive'
  );
  user.wishlist = user.wishlist.filter((product) => product?.isActive);
  return user.wishlist;
}

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getUserWishlist(req.user._id);
  res.json({ wishlist });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Invalid product.');
  }

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  const user = await User.findById(req.user._id);
  const exists = user.wishlist.some((id) => id.equals(product._id));

  if (exists) {
    user.wishlist = user.wishlist.filter((id) => !id.equals(product._id));
  } else {
    user.wishlist.push(product._id);
  }

  await user.save();
  const wishlist = await getUserWishlist(req.user._id);

  res.json({
    wishlist,
    added: !exists,
    message: exists
      ? 'Removed from your wishlist.'
      : 'Added to your wishlist.',
  });
});
