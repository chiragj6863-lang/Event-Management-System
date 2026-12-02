import express from 'express';
import { getDashboardAnalytics } from '../controllers/analyticsController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get(
  '/',
  protect,
  authorizeRoles('organizer', 'admin'),
  getDashboardAnalytics
);

export default router;
