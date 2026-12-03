import express from 'express';
import { body } from 'express-validator';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/', getCart);

router.post(
  '/',
  [
    body('productId').isMongoId().withMessage('Invalid product.'),
    body('quantity')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Quantity must be at least 1.'),
  ],
  validate,
  addToCart
);

router.patch(
  '/:productId',
  [
    body('quantity')
      .isInt({ min: 0 })
      .withMessage('Quantity must be zero or more.'),
  ],
  validate,
  updateCartItem
);

router.delete('/:productId', removeCartItem);
router.delete('/', clearCart);

export default router;
