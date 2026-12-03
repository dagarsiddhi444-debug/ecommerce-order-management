import express from 'express';
import { body } from 'express-validator';
import {
  getAllOrders,
  updateOrderStatus,
  getAdminStats,
} from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ORDER_STATUSES } from '../models/Order.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/orders', getAllOrders);
router.patch(
  '/orders/:id/status',
  [
    body('status')
      .isIn(ORDER_STATUSES)
      .withMessage('Choose a valid order status.'),
  ],
  validate,
  updateOrderStatus
);

export default router;
