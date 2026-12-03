import express from 'express';
import { body } from 'express-validator';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  addAddress,
  deleteAddress,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const emailRule = body('email')
  .trim()
  .isEmail()
  .withMessage('Please enter a valid email address.')
  .normalizeEmail();

const addressRules = [
  body('fullName').trim().notEmpty().withMessage('Full name is required.'),
  body('phone').trim().notEmpty().withMessage('Phone number is required.'),
  body('street').trim().notEmpty().withMessage('Street address is required.'),
  body('city').trim().notEmpty().withMessage('City is required.'),
  body('state').trim().notEmpty().withMessage('State is required.'),
  body('postalCode').trim().notEmpty().withMessage('Postal code is required.'),
  body('country').trim().notEmpty().withMessage('Country is required.'),
];

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    emailRule,
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters.'),
  ],
  validate,
  register
);

router.post(
  '/login',
  [emailRule, body('password').notEmpty().withMessage('Password is required.')],
  validate,
  login
);

router.post('/logout', logout);
router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.'),
    body('email').optional().trim().isEmail().withMessage('Enter a valid email.'),
  ],
  validate,
  updateProfile
);

router.put(
  '/password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters.'),
  ],
  validate,
  changePassword
);

router.post('/addresses', protect, addressRules, validate, addAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);

export default router;
