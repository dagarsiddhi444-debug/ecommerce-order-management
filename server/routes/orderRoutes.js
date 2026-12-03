import express from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

const shippingRules = [
  body('shippingAddress.fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.'),
  body('shippingAddress.phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.'),
  body('shippingAddress.street')
    .trim()
    .notEmpty()
    .withMessage('Street address is required.'),
  body('shippingAddress.city')
    .trim()
    .notEmpty()
    .withMessage('City is required.'),
  body('shippingAddress.state')
    .trim()
    .notEmpty()
    .withMessage('State is required.'),
  body('shippingAddress.postalCode')
    .trim()
    .notEmpty()
    .withMessage('Postal code is required.'),
  body('shippingAddress.country')
    .trim()
    .notEmpty()
    .withMessage('Country is required.'),
  body('paymentMethod')
    .isIn(['COD', 'Demo Card'])
    .withMessage('Choose a valid payment method.'),
];

router.post('/', shippingRules, validate, createOrder);
router.get('/mine', getMyOrders);
router.get('/:id', getOrderById);
router.patch('/:id/cancel', cancelMyOrder);

export default router;
