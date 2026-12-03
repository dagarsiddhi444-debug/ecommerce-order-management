import express from 'express';
import { body } from 'express-validator';
import {
  getProducts,
  getAdminProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import {
  getProductReviews,
  createReview,
} from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const productRules = [
  body('name').trim().notEmpty().withMessage('Product name is required.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required.'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number.'),
  body('category').isMongoId().withMessage('Please choose a valid category.'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a whole number of zero or more.'),
];

const optionalProductRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product name cannot be empty.'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty.'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number.'),
  body('category')
    .optional()
    .isMongoId()
    .withMessage('Please choose a valid category.'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a whole number of zero or more.'),
];

router.get('/', getProducts);

router.get('/admin/all', protect, adminOnly, getAdminProducts);

router.get('/:id', getProduct);

router.get('/:productId/reviews', getProductReviews);

router.post(
  '/:productId/reviews',
  protect,
  [
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5.'),
    body('comment')
      .trim()
      .isLength({ min: 5, max: 1200 })
      .withMessage('Review must be between 5 and 1200 characters.'),
  ],
  validate,
  createReview
);

router.post(
  '/',
  protect,
  adminOnly,
  productRules,
  validate,
  createProduct
);

router.put(
  '/:id',
  protect,
  adminOnly,
  optionalProductRules,
  validate,
  updateProduct
);

router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
