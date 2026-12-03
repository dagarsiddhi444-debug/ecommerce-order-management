import express from 'express';
import { body } from 'express-validator';
import {
  getMyReviewForProduct,
  updateReview,
  deleteReview,
  getAdminReviews,
  approveReview,
} from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/admin', protect, adminOnly, getAdminReviews);
router.patch(
  '/admin/:id/approve',
  protect,
  adminOnly,
  [body('isApproved').optional().isBoolean()],
  validate,
  approveReview
);

router.get('/mine/:productId', protect, getMyReviewForProduct);

router.put(
  '/:id',
  protect,
  [
    body('rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5.'),
    body('comment')
      .optional()
      .trim()
      .isLength({ min: 5, max: 1200 })
      .withMessage('Review must be between 5 and 1200 characters.'),
  ],
  validate,
  updateReview
);

router.delete('/:id', protect, deleteReview);

export default router;
