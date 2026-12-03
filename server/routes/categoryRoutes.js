import express from 'express';
import { body } from 'express-validator';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/', getCategories);

router.post(
  '/',
  protect,
  adminOnly,
  [body('name').trim().notEmpty().withMessage('Category name is required.')],
  validate,
  createCategory
);

router.put(
  '/:id',
  protect,
  adminOnly,
  [body('name').trim().notEmpty().withMessage('Category name is required.')],
  validate,
  updateCategory
);

router.delete('/:id', protect, adminOnly, deleteCategory);

export default router;
