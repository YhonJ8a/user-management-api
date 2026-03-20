import { Router } from 'express';
import { UserController } from '../controllers/User.controller';
import { validate } from '../middlewares/Validate.middleware';
import {
    createUserSchema,
    updateUserSchema,
    paginationSchema,
} from '../validators/User.validator';

const router = Router();
const controller = new UserController();

/**
 * @route   GET /api/users
 * @desc    Get all users with pagination
 * @query   page, limit
 */
router.get('/', validate(paginationSchema, 'query'), controller.getAll);

/**
 * @route   GET /api/users/:id
 * @desc    Get a user by UUID
 */
router.get('/:id', controller.getById);

/**
 * @route   POST /api/users
 * @desc    Create a new user (password is hashed automatically)
 */
router.post('/', validate(createUserSchema), controller.create);

/**
 * @route   PATCH /api/users/:id
 * @desc    Partially update a user
 */
router.patch('/:id', validate(updateUserSchema), controller.update);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete a user
 */
router.delete('/:id', controller.delete);

export default router;