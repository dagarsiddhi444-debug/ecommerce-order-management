import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseImages(images) {
  if (!images) return [];
  if (Array.isArray(images)) {
    return images.map((image) => String(image).trim()).filter(Boolean);
  }
  return String(images)
    .split(/[\n,]/)
    .map((image) => image.trim())
    .filter(Boolean);
}

async function buildFilter(query, includeInactive = false) {
  const filter = {};
  if (!includeInactive) filter.isActive = true;

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { brand: regex }];
  }

  if (query.category) {
    let categoryId = query.category;
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      const category = await Category.findOne({ slug: query.category });
      categoryId = category?._id;
    }
    if (!categoryId) {
      filter._id = null;
    } else {
      filter.category = categoryId;
    }
  }

  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }

  if (query.featured === 'true') filter.featured = true;

  return filter;
}

function getSort(sort) {
  switch (sort) {
    case 'price-asc':
      return { price: 1 };
    case 'price-desc':
      return { price: -1 };
    case 'rating':
      return { ratingAverage: -1, ratingCount: -1 };
    case 'name':
      return { name: 1 };
    default:
      return { createdAt: -1 };
  }
}

export const getProducts = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 9, 1), 60);
  const filter = await buildFilter(req.query);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(getSort(req.query.sort))
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    products,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
    total,
  });
});

export const getAdminProducts = asyncHandler(async (req, res) => {
  const filter = await buildFilter(req.query, true);
  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

  res.json({ products });
});

export const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id)
    ? { _id: id, isActive: true }
    : { slug: id, isActive: true };

  const product = await Product.findOne(query).populate(
    'category',
    'name slug'
  );

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  res.json({ product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    brand,
    price,
    compareAtPrice,
    category,
    stock,
    featured,
    isActive,
  } = req.body;

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    res.status(400);
    throw new Error('Please choose a valid category.');
  }

  const product = await Product.create({
    name,
    description,
    brand,
    price,
    compareAtPrice: compareAtPrice || undefined,
    category,
    images: parseImages(req.body.images),
    stock,
    featured: Boolean(featured),
    isActive: isActive === undefined ? true : Boolean(isActive),
  });

  res.status(201).json({ product, message: 'Product created.' });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  if (req.body.category) {
    const categoryExists = await Category.findById(req.body.category);
    if (!categoryExists) {
      res.status(400);
      throw new Error('Please choose a valid category.');
    }
  }

  const fields = [
    'name',
    'description',
    'brand',
    'price',
    'compareAtPrice',
    'category',
    'stock',
    'featured',
    'isActive',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) product[field] = req.body[field];
  });

  if (req.body.images !== undefined) {
    product.images = parseImages(req.body.images);
  }

  await product.save();
  res.json({ product, message: 'Product updated.' });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  await Promise.all([
    Review.deleteMany({ product: product._id }),
    Cart.updateMany({}, { $pull: { items: { product: product._id } } }),
    User.updateMany({}, { $pull: { wishlist: product._id } }),
    product.deleteOne(),
  ]);

  res.json({ message: 'Product deleted.' });
});
